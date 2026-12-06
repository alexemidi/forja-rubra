const fs = require('node:fs'), path = require('node:path');
const esbuild = require('esbuild');
const { gerarProjecoes } = require('./lib/projecoes.cjs');
const { obterCatalogoCanonicaItems } = require('./lib/catalogo-itens.cjs');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const out = path.join(root, '.build-' + process.pid);
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, s) => {
  const file = path.join(out, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, s);
};
const compile = p => esbuild.transformSync(read(p), {
  loader: 'ts', target: 'es2022', sourcefile: p, legalComments: 'none', minifyWhitespace: true, minifySyntax: true
}).code;

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
try {
  esbuild.buildSync({
    entryPoints: [path.join(root, 'src/aplicacao/runtime.ts')], bundle: true, format: 'iife', target: 'es2022',
    legalComments: 'none', minify: true, outfile: path.join(out, 'js/runtime.js')
  });

  const source = JSON.parse(read('src/paginas/manifesto.json'));
  const templates = {
    '<!--FORJA-SHARED-DIALOGS-->': read('src/ui/templates/dialogos-personagem.html'),
    '<!--FORJA-CREATION-NAV-->': read('src/ui/templates/navegacao-criacao.html'),
    '<!--FORJA-CREATION-FOOTER-->': read('src/ui/templates/rodape-criacao.html')
  };
  const cards = JSON.parse(read('dados/magias-cards.json'));

  fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
  fs.cpSync(path.join(root, 'src/estilos'), path.join(out, 'src/estilos'), { recursive: true });

  const usedData = new Set(Object.values(source).flatMap(entry => Object.values(entry.data)));
  for (const file of usedData) if (fs.existsSync(path.join(root, file))) write(file, JSON.stringify(JSON.parse(read(file))));
  write('src/compartilhado/inicializar.js', compile('src/compartilhado/inicializar.ts'));

  const projections = gerarProjecoes(obterCatalogoCanonicaItems(root), JSON.parse(read('dados/improvement_data.json')), cards);
  for (const [name, value] of Object.entries(projections)) write('dados/' + name + '.json', JSON.stringify(value));

  const manifest = {};
  for (const [page, entry] of Object.entries(source)) {
    const scripts = entry.scripts.map((parts, i) => {
      const file = `js/${page}-${i}.js`;
      write(file, parts.map(compile).join('\n'));
      return file;
    });
    manifest[page] = { scripts, data: entry.data };
    const html = Object.entries(templates).reduce((text, [marker, fragment]) => text.replace(marker, fragment), read(`src/paginas/${page}.html`))
      .replace(/<!--FORJA-SPELL:([^>]+)-->/g, (_, id) => {
        if (!cards[id]) throw Error('Magia ausente: ' + id);
        return cards[id];
      });
    write(page + '.html', html);
  }
  write('paginas.json', JSON.stringify(manifest));
  write('build.json', JSON.stringify({ generatedAt: new Date().toISOString(), pages: Object.keys(source) }));

  fs.rmSync(dist, { recursive: true, force: true });
  fs.renameSync(out, dist);
  console.log('Build publicado em ' + dist);
} catch (error) {
  fs.rmSync(out, { recursive: true, force: true });
  throw error;
}
