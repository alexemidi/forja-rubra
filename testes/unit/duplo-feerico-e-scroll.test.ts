/**
 * Suíte de Testes Unitários: Duplo Feérico e Rolagem Automática entre Escolhas
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// 1. Validar que Duplo Feérico existe em dados/criador-regionalOrigins.json
const regionalOriginsPath = resolve(process.cwd(), 'dados/criador-regionalOrigins.json');
const regionalOrigins = JSON.parse(readFileSync(regionalOriginsPath, 'utf-8'));
const duplo = regionalOrigins.find((o: any) => o.nome === 'Duplo Feérico');
assert.ok(duplo, 'Origem regional Duplo Feérico deve existir no catálogo de origens regionais');
assert.equal(duplo.regiao, 'Pondsmânia');

// 2. A seleção de Duplo Feérico não deve aparecer na Fase 3 (Origem)
const prereqPath = resolve(process.cwd(), 'src/regras/criador/pericias-prerequisitos.ts');
const prereqCode = readFileSync(prereqPath, 'utf-8');
assert.ok(!prereqCode.includes('duploFeericoChoiceSection'), 'pericias-prerequisitos.ts não deve renderizar a escolha do poder na Fase 3');
assert.ok(!prereqCode.includes('duplo-feerico-select-dropdown'), 'pericias-prerequisitos.ts não deve processar a escolha do poder na Fase 3');

// 3. A escolha de Duplo Feérico não deve bloquear a conclusão da Fase 3
const racaPath = resolve(process.cwd(), 'src/funcionalidades/criador/fases/02-raca-atributos.ts');
const racaCode = readFileSync(racaPath, 'utf-8');
const originMissingChoicesCode = racaCode.slice(racaCode.indexOf('function originMissingChoices'), racaCode.indexOf('function skillMissingChoices'));
assert.ok(!originMissingChoicesCode.includes('selectedDuploFeericoPower'), 'originMissingChoices não deve exigir o poder de Duplo Feérico');

// 4. A seleção da origem regional não deve rolar até uma escolha de Duplo Feérico
const expansoesPath = resolve(process.cwd(), 'src/regras/criador/expansoes-raciais.ts');
const expansoesCode = readFileSync(expansoesPath, 'utf-8');
assert.ok(!expansoesCode.includes('duploFeericoChoiceSection'), 'expansoes-raciais.ts não deve procurar uma escolha de Duplo Feérico na origem');
assert.ok(expansoesCode.includes('if(state.step!==4)return;'), 'scrollToNextSkillGroup deve executar na Fase 4 (Perícias)');
assert.ok(!expansoesCode.includes('if(state.step!==3)return;'), 'scrollToNextSkillGroup não deve mais checar step 3');

// 5. Validar que 01-identidade-escolhas.ts invoca scrollToNextSkillGroup
const identPath = resolve(process.cwd(), 'src/funcionalidades/criador/fases/01-identidade-escolhas.ts');
const identCode = readFileSync(identPath, 'utf-8');
assert.ok(identCode.includes('scrollToNextSkillGroup(group)'), '01-identidade-escolhas.ts deve invocar scrollToNextSkillGroup após selecionar perícia');

// 6. A seleção e a obrigatoriedade de Duplo Feérico devem permanecer na Fase 6 (Poderes)
const poderesPath = resolve(process.cwd(), 'src/funcionalidades/criador/fases/06-poderes.ts');
const poderesCode = readFileSync(poderesPath, 'utf-8');
assert.ok(poderesCode.includes('hasDuploFeerico()&&!selectedDuploFeericoPower()'), '06-poderes.ts deve checar duplo feérico pendente');

const regionalRulesPath = resolve(process.cwd(), 'src/regras/criador/idade-complicacoes-e-caminho.ts');
const regionalRulesCode = readFileSync(regionalRulesPath, 'utf-8');
assert.ok(regionalRulesCode.includes("panel('Duplo Feérico · Habilidade de Classe de 1º Nível'"), 'A fase de Poderes deve renderizar o seletor de Duplo Feérico');
assert.ok(regionalRulesCode.includes('(globalThis as any).renderDuploFeericoBrowser=renderDuploFeericoBrowser'), 'A interface de Duplo Feérico deve ser registrada para a navegação sequencial da fase');
assert.ok(regionalRulesCode.includes('data-action="duplo-feerico-preview"'), 'A lista deve permitir pré-visualizar habilidades de classe');
assert.ok(regionalRulesCode.includes('data-action="duplo-feerico-select"'), 'A prévia deve permitir escolher uma habilidade');
assert.ok(regionalRulesCode.includes('esc(preview.descricao||\'Descrição não cadastrada.\')'), 'A prévia deve exibir a descrição da habilidade');
assert.ok(!regionalRulesCode.includes('if(step===3&&hasDuploFeerico()'), 'A seleção de Duplo Feérico não deve bloquear a Fase 3');
assert.ok(regionalRulesCode.includes('if(step===6&&hasDuploFeerico()'), 'A seleção de Duplo Feérico deve continuar obrigatória na Fase 6');

const seqPath = resolve(process.cwd(), 'src/funcionalidades/criador/fases/poderes-sequenciais.ts');
const seqCode = readFileSync(seqPath, 'utf-8');
assert.ok(seqCode.includes("stages.push({type:'duplo_feerico',label:'Duplo Feérico'})"), 'poderes-sequenciais.ts deve incluir Duplo Feérico na sequência da Fase 6');

console.log('✔ Duplo Feérico é escolhido apenas na Fase de Poderes!');
