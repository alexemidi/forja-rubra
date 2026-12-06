# Forja Rubra unificada

Gerador de personagens, ficha digital e ferramentas de mesa para Tormenta 20.

## Executar

Requer Node.js 22 ou superior. Abra o terminal nesta pasta:

```powershell
npm ci
npm run dev
```

Abra **http://127.0.0.1:4300/**. A nuvem está desativada por padrão nesta versão de validação. Não existe conexão automática ao Supabase de produção.

## Pastas

- `src/`: fontes da aplicação (TypeScript) e estilos.
- `dados/`: catálogos canônicos.
- `testes/`: verificações automatizadas.
- `ferramentas/`: build, servidor local e executores de teste.
- `dist/`: build gerado por `npm run build`. Não editar. Para hospedagem estática, publique somente o conteúdo de `dist/`.

O build monta cada página a partir de `src/paginas/manifesto.json` e publica `dist/` de uma só vez. Reinicie o servidor após gerar um novo build.

## Testar

```powershell
npx playwright install chromium
npm run check
```

`check` executa a checagem estrita de tipos (`npm run typecheck`), a compilação (`npm run build`), a suíte de testes (`npm test`) e os testes em Chromium (`npm run test:e2e`). Os resultados ficam em `test-results/`.

## Transferir fichas de outro endereço

O armazenamento do navegador pertence ao endereço e à porta. Para levar fichas de outra instalação:

1. No endereço antigo, abra **somente `/backup.html`** e baixe o backup completo. A tela apenas lê os dados ao exportar.
2. Neste projeto, execute `npm start` e abra `http://127.0.0.1:4300/backup.html`.
3. Escolha o arquivo, confira a prévia e importe. Antes da importação será baixado um backup do destino.

As entradas presentes no arquivo substituem as correspondentes no destino; as demais permanecem. Reimportar o mesmo arquivo não acrescenta duplicatas. Campos desconhecidos são preservados. Credenciais e sessões de autenticação não são transferidas.

## Arquitetura (`CodeGuideline.md`)

- `src/interfaces/`: contratos TypeScript (`attributes.ts`, `vitals.ts`, `equipment.ts`, `companions.ts`, `powers.ts`, `character-sheet.ts`, `market.ts`) e declarações globais (`ambient.d.ts`, `forja.d.ts`).
- `src/lib/t20/` e `src/lib/storage/`: regras puras de Tormenta 20 sem DOM, além de persistência segura, backup e separação de estado de interface.
- `src/nucleo/`: cálculos compartilhados entre ficha, loja e PDF (mochilas, montarias, vitais, marcas de distinção, cálculo por operação).
- `src/regras/`: regras de criação e ficha consumidas pelas páginas.
- `src/ui/`: componentes visuais padronizados (`modal.ts` com os 3 modelos canônicos de modal, `card-inventario.ts`, `cabecalho.ts`, `icones-condicoes.ts`, `reducao-dano.ts`) e `templates/` HTML usados pelo build.
- `src/funcionalidades/`: telas e comportamentos por página (criador, loja, taverna, grimório, guilda etc.); `funcionalidades/modulos/` reúne os módulos de domínio tipados.
- `src/integracoes/`: exportação (PDF, Roll20, texto de personagem) e serviços; `integracoes/modulos/` traz a exportação tipada.
- `src/paginas/`: HTML de cada página, `manifesto.json` e `registro.ts`.
- `src/compartilhado/`: inicialização, armazenamento, autenticação, ícones SVG (`icones.ts`), cabeçalho e botão de voltar ao topo.
- `src/estilos/`: CSS por página; `estilos/compartilhado/` traz tokens, componentes e a regra mobile (`mobile.css`).
- `src/aplicacao/runtime.ts`: composição do runtime compilado por `esbuild` em `ferramentas/build.cjs`.

### Celular

No celular (até 760 px) as barras de filtro e painéis laterais rolam junto com a página; um botão de voltar ao topo aparece após rolar uma tela (`src/compartilhado/voltar-ao-topo.ts`, estilos em `src/estilos/compartilhado/mobile.css`).

### Refatoração que ainda precisa continuar

Os adaptadores ainda compartilham estado global e há cálculos e handlers antigos fora do núcleo. A ficha ainda carrega os controladores de criação, embora sua navegação não seja montada na ficha finalizada. Algumas ferramentas seguem em iframe. Não remover esses adaptadores antes de substituir seus contratos e testar os fluxos correspondentes. O detalhamento está em [docs/estado-integracao.md](docs/estado-integracao.md).

### Navegação em modo local

O SDK do Supabase só é solicitado quando `window.__FORJA_ENV__.ENABLE_CLOUD` é `true`; o modo local inicia sem depender desse serviço externo. Loja, Taverna e Grimório integrados preservam seus iframes ao trocar de área; o contexto é atualizado ao reabrir. O pré-carregamento inclui Distinções e Grimório. As ferramentas usam o título Forja Rubra seguido do nome da página e retorno no cabeçalho, à esquerda do menu. A Taverna integrada não replica cabeçalho nem rodapé dentro do iframe. A loja integrada mantém apenas Finalizar compra no rodapé, exibido quando o carrinho contém itens; o iframe publica a contagem pelo canal validado da loja.

### Cálculos por operação

A atualização parcial de equipamento compartilha os cálculos passivos dentro da mesma operação. O consumo de itens agenda a atualização do personagem salvo sem repetir um salvamento completo imediato. Moedas e carga pertencem ao quadro da mochila; parceiros aparecem abaixo da redução de dano, no bloco de Defesa; o estado das condições e seu botão de adicionar ficam junto ao título Condições. O seletor de condições mantém as regras do catálogo e apresenta nomes com ícones em quatro colunas e a descrição selecionada ao lado.

`persistNavigationNow()` preserva o estado salvo sem reconstruir os totais de perícias. Alterações de personagem continuam usando `persistNow()`. `renderStage()` e salvamentos completos compartilham os efeitos passivos durante uma única operação síncrona, pelo adaptador `ForjaCalculo`; o cache é descartado no `finally`. Isso não cria cache persistente entre alterações e não substitui as fórmulas legadas. A substituição completa da navegação de páginas continua pendente.


### Mochilas e equipamento de montarias

O cálculo compartilhado em `src/nucleo/mochilas.ts` compõe atributo de carga, mochilas e poderes. A mochila comum é vestida sem consumir o limite; a armação é um acessório de mochila sem consumir esse limite. Mochila de aventureiro concede +2 ou +6 com armação, e mochila de carga concede +10. Andarilho Carregado e Organizadinhos participam do cálculo; Bolsões Insanos e Soldado de Infantaria também. Ficha, loja e PDF usam os mesmos bônus.

As entradas de inventário preservam seus identificadores e campos desconhecidos. Equipamento animal usa `mountPartnerId`; conteúdo de alforje usa `carriedByMountId`. Equipamento e carga de uma montaria removida retornam à disponibilidade do herói. Montarias exigem tamanho maior que o personagem, respeitam dois itens vestidos, sela antes de alforje e proibição de armadura pesada para montarias voadoras. Testes de Cavalgar, quedas, ações adicionais e efeitos que dependem de rolagens continuam sendo resolvidos pelo jogador; o controle de guiar confirma o sucesso, sem rolar dados automaticamente. Estas integrações não encerram as demais pendências de refatoração.


### Estábulo e carregamento compartilhado

`estabulo.html` reúne exclusivamente montarias, com catálogo em `dados/montarias.json` extraído do texto fornecido e registro no mesmo contrato de parceiros do herói ativo. Tamanho e patamar recebido são explícitos; receber por campanha não simula uma compra. A ficha e o menu fornecem acesso ao Estábulo.

A inicialização compartilhada controla uma cobertura opaca durante a abertura das páginas. Integrações de iframe apresentam a cobertura quando a espera ultrapassa 180 ms e a retiram ao sinal de prontidão do destino; não há atraso artificial para exibir a animação. Ícones e filtros de condições compartilham a cor de categoria; as descrições oficiais permanecem separadas dos controles de interface.

### Poções da Taverna independente

A escolha de poção fora da ficha usa `ficha.html?comprarPocao=<circulo>` para retomar o Grimório integrado ao herói ativo. O parâmetro é validado, consumido e substituído por `view=grimoire`; recarregar preserva o contexto de compra. Abrir a seleção não debita tibares: a confirmação continua no contrato existente de compra da Taverna. A Taverna embutida continua usando a mensagem `choose-potion-spell` do próprio iframe.

### Marcas de distinção e catálogo da ficha

A ficha carrega `DATA.distinctions`, assim como o criador. A última distinção adquirida fica em `distinctions.selectedId`; sua revogação retira os efeitos calculados. `src/nucleo/marcas-distincoes.ts` compõe bônus fixos de perícia, substituições de atributo, Defesa da Amazona condicionada à armadura e PM do Cavaleiro Feérico por poder adquirido. O adaptador exclui marcas da inferência textual para não duplicar bônus nem converter efeitos condicionais em permanentes. Poderes continuam disponíveis junto dos poderes de classe.

A automatização de marcas não está completa: concessões que exigem escolher magia, equipamento, mestre dracônico ou parceiro, e efeitos que dependem de alvo/cena precisam de contratos próprios. Seus textos continuam disponíveis nas habilidades; não são aplicados como bônus permanentes.

O cancelamento de nível conserva um retrato completo em `levelUpBefore` até confirmar a conclusão. Cancelar restaura esse retrato mesmo depois de recarregar; fichas antigas sem retrato mantêm o procedimento legado de remoção do último nível. A confirmação ou o cancelamento elimina o retrato transitório.
