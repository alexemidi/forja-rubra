const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const ler = arquivo => fs.readFileSync(path.join(raiz, arquivo), 'utf8');

const css = ler('src/estilos/compartilhado/mobile.css');
assert.match(css, /@media \(max-width: 760px\)[\s\S]*\.search-row[\s\S]*position: static !important/, 'barras de filtro devem rolar junto no celular');
assert.match(css, /\.forja-voltar-topo\.is-visible/, 'botao de voltar ao topo precisa de estado visivel');

const manifesto = JSON.parse(ler('src/paginas/manifesto.json'));
for (const [pagina, definicao] of Object.entries(manifesto)) {
  if (pagina === 'backup') continue;
  assert.ok(definicao.scripts.some(lista => lista.includes('src/compartilhado/voltar-ao-topo.ts')), `${pagina}: falta o botao de voltar ao topo`);
  assert.ok(ler(`src/paginas/${pagina}.html`).includes('compartilhado/mobile.css'), `${pagina}: falta mobile.css`);
}

const script = ler('src/compartilhado/voltar-ao-topo.ts');
assert.ok(!/style\s*=/.test(script) && !/createElement\('style'\)/.test(script), 'botao nao pode usar CSS inline');
console.log('Mobile: barras estaticas e botao de topo OK');
