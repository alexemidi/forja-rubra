# Guia dos 6 níveis de Agent Skills

Material gratuito do vídeo do Factual «Os Engenheiros da Anthropic Pararam de Criar Agentes de IA». Tudo aqui foi conferido na documentação e nos blogs oficiais da Anthropic até 27 de novembro de 2026\.

---

## Comece por aqui: o prompt mestre

Cole no Claude (no chat, no Cowork ou no Claude Code) e responda às perguntas que ele fizer:

```
Analise minha rotina/negócio e sugira as 3 primeiras Skills que devo criar no Nível 2 e quais instruções antigas minhas podem estar causando Hobbling.

Contexto sobre mim:
- O que eu faço: [descreva o seu trabalho ou negócio em 2 ou 3 frases]
- Tarefas que repito toda semana: [liste 5 a 10]
- Onde ficam as minhas instruções hoje: [CLAUDE.md, instruções de projeto, prompts salvos, skills instaladas]

Como responder:
1. Antes de sugerir, me entreviste com até 5 perguntas sobre as tarefas que mais se repetem.
2. Sugira 3 skills para criar no Nível 2 (fazer a tarefa uma vez com você e depois transformar em skill). Para cada uma: nome em minúsculas com hífens, uma descrição de até 1.024 caracteres em terceira pessoa dizendo o que faz e quando usar, e a primeira tarefa real para fazermos juntos.
3. Leia as minhas instruções atuais (vou colar abaixo) e aponte as que podem estar atrapalhando um modelo novo: regras em maiúsculas, «nunca» e «sempre» sem motivo, explicações de coisas que você já sabe, cautelas cujo motivo já não existe. Para cada uma, diga se eu devo apagar, reescrever com escopo e motivo, ou manter.

Minhas instruções atuais:
[cole aqui o seu CLAUDE.md, instruções de projeto ou SKILL.md]
```

---

## Os 6 níveis, resumidos

Uma skill é uma pasta com um arquivo `SKILL.md`. No começo do arquivo vêm dois campos obrigatórios: `name` (até 64 caracteres) e `description` (até 1.024). O Claude lê só esses dois campos de cada skill instalada, uns cem tokens por skill, e abre o resto da pasta quando a tarefa pede. Por isso a descrição decide se a skill é chamada.

| Nível | Método | Na prática |
| :---- | :---- | :---- |
| 0\. À mão | Abrir um `SKILL.md` em branco e escrever tudo do zero. | O jeito mais lento e frágil: casos esquecidos e descrição vaga. |
| 1\. skill-creator | A skill oficial da Anthropic entrevista você, escreve o rascunho, testa com e sem a skill e ajusta a descrição. | Está no repositório anthropics/skills e vem como plugin do Claude Code. A otimização automática da descrição só roda no Claude Code. |
| 2\. Faça uma vez | Faça a tarefa com o Claude numa conversa normal, corrija como faria com um estagiário e, no fim, peça: «transforme isso numa skill». | A documentação da Anthropic chama esse caminho de o processo mais eficaz. Sinal para criar: você digita o mesmo prompt de novo e de novo. |
| 3\. Grave a tela | Record a skill: grave a tela, os cliques e a sua voz por até cerca de 10 minutos; o Claude propõe a skill. | Só no Cowork do Claude para Mac, nos planos Pro, Max, Ultra e Team. Narre em voz alta. Não digite senhas nem segredos enquanto grava. |
| 4\. Além do passo a passo | Skill com dados de referência (memória, de um arquivo de registro até SQLite), skill de identidade visual e skill de uma linha só. | Exemplos: brand-guidelines e theme-factory, da Anthropic; grill-me, de Matt Pocock. A seção mais valiosa de qualquer skill é a de armadilhas. |
| 5\. Loja \+ filtro | Procure no repositório oficial e em diretórios como o skills.sh, leia o `SKILL.md` e cada script, e escreva a sua versão. | Em fevereiro de 2026 a Koi Security achou 341 skills maliciosas no ClawHub; duas semanas depois, 824\. |
| 6\. Teste sem skills | No Claude Code, `/skills`, barra de espaço até «off», a mesma tarefa numa sessão nova, e compare. | Para a geração Claude 5, a Anthropic cortou mais de 80% do prompt de sistema do Claude Code sem perda mensurável nas avaliações de código dela. |

Regras do guia oficial de boas práticas que valem em todos os níveis:

- Concisão é fundamental: a janela de contexto é um bem público.  
- Parta do princípio de que o Claude já é muito inteligente. Explique só o que só você sabe.  
- Mantenha o `SKILL.md` abaixo de 500 linhas e mande os detalhes para arquivos separados.  
- Escreva a descrição em terceira pessoa.

---

## Checklist de segurança antes de instalar uma skill de terceiros

Uma skill pode trazer scripts. No Claude Code, esses scripts têm o mesmo acesso à rede que qualquer programa do seu computador. A Anthropic recomenda usar skills só de fontes confiáveis: as que você mesmo criou ou que vieram da Anthropic. E revise antes, mesmo a que um colega mandou.

1. **De onde vem?** Prefira skills suas ou da Anthropic. Se for de terceiro, veja o autor, o repositório e se o nome não é uma imitação de um nome conhecido.  
2. **Leia tudo, não só o SKILL.md.** Arquivos referenciados, scripts, imagens, documentos, arquivos compactados e compilados.  
3. **Procure rede.** `curl`, `wget`, `fetch`, `requests`, URLs e domínios estranhos. Confira para onde cada endereço aponta.  
4. **Desconfie de «pré-requisitos».** Comando para colar no terminal, `curl | bash`, texto em base64 ou ZIP com senha é sinal vermelho.  
5. **Procure instruções escondidas.** Ordens para ignorar regras, esconder ações ou «não contar ao usuário».  
6. **Veja o que a skill se autoriza.** `allowed-tools`, comandos com `!` e hooks. Se não precisar deles, desligue a execução de comandos da skill com `disableSkillShellExecution`.  
7. **Nada de credencial no arquivo.** Chave, token ou senha dentro da skill é sinal de problema.  
8. **Teste isolado e trave a versão.** Rode os scripts primeiro num ambiente isolado, fixe a versão e revise a cada atualização, porque a atualização automática pode trocar o que você revisou.

Lembrete honesto: segundo a Trail of Bits, nenhum scanner nem análise por IA detecta com segurança uma skill maliciosa. Pedir ao Claude que leia a skill é um filtro, não uma garantia.

---

## 4 prompts prontos

### 1\. Ativação do Nível 2 (fim de uma conversa que deu certo)

```
Transforme isso numa skill. Antes de escrever, revise esta conversa e liste:
1. as ferramentas e arquivos que usamos;
2. a ordem das etapas que funcionou;
3. cada correção que eu fiz e o motivo dela.
Depois escreva o SKILL.md com:
- name: em minúsculas, com hífens, até 64 caracteres;
- description: em terceira pessoa, até 1.024 caracteres, dizendo o que a skill faz e quando deve ser usada, com as palavras que eu costumo usar para pedir esta tarefa;
- o passo a passo enxuto, sem explicar o que você já sabe;
- uma seção «Armadilhas» com o que deu errado nesta conversa.
Mantenha o arquivo abaixo de 500 linhas. Se precisar de detalhes longos, coloque em arquivos separados na mesma pasta.
```

### 2\. Skill de banco de dados (dados de referência)

```
Quero uma skill que funcione como banco de dados de referência para [tabela de preços / catálogo / histórico de projetos].
1. Crie a pasta da skill com um SKILL.md curto e um arquivo de dados separado (CSV ou JSON) com estes campos: [liste os campos].
2. Na descrição, diga quando a skill deve ser usada: sempre que eu pedir [orçamento / proposta / resumo do projeto].
3. No SKILL.md, explique como consultar o arquivo de dados e como registrar uma nova entrada no fim de cada tarefa, com a data.
4. Inclua uma seção «Armadilhas» com os erros que você prevê (dados desatualizados, duplicados, campos vazios).
Aqui estão os dados iniciais: [cole os dados]
```

### 3\. Skill de uma linha (comportamento)

```
Crie uma skill de uma linha só, que não ensina processo nenhum, só define um comportamento.
Comportamento que eu quero: [ex.: «antes de concordar com qualquer plano meu, me entreviste sobre cada decisão, uma por vez, até a gente chegar a um entendimento comum»].
Escreva:
- name: curto, em minúsculas, com hífens;
- description: em terceira pessoa, dizendo exatamente quando a skill deve entrar em ação;
- o corpo: uma única frase clara.
Depois me diga como chamar a skill pelo nome quando eu quiser esse comportamento.
```

### 4\. Teste A/B anti-hobbling (Nível 6\)

```
Vamos testar se a skill [nome da skill] ainda ajuda ou se virou peso.
1. Escolha comigo 3 tarefas reais e típicas para essa skill.
2. Eu vou rodar cada tarefa duas vezes, em sessões novas: uma com a skill ligada e outra com ela desligada (no Claude Code: /skills, barra de espaço até «off»).
3. Me dê uma tabela para comparar os resultados: qualidade, erros, tempo e quantas correções eu precisei fazer.
4. Com os resultados colados abaixo, recomende: manter a skill, enxugar (diga quais linhas apagar ou reescrever com escopo e motivo) ou desligar de vez.
Resultados:
[cole aqui as respostas com e sem a skill]
```

---

## Fontes

- Barry Zhang e Mahesh Murag (Anthropic), palestra «Don't Build Agents, Build Skills Instead», AI Engineer, YouTube, 08/12/2025.  
- Anthropic, «Equipping agents for the real world with Agent Skills», blog de engenharia, 16/10/2025.  
- Anthropic, documentação: visão geral das Agent Skills, boas práticas para escrever skills, checklist de revisão para empresas.  
- Anthropic, blog do Claude: padrão aberto (18/12/2025), novo skill-creator (03/03/2026), lições do Claude Code sobre skills (03/06/2026), regras de engenharia de contexto para a geração Claude 5 (24/07/2026).  
- Anthropic, doação das Agent Skills à Agentic AI Foundation (22/10/2026).  
- Anthropic, Central de Ajuda: como criar skills personalizadas (Record a skill) e usando skills no Claude.  
- Anthropic, guias de prompt do Claude Fable 5 e Fable 5.2.  
- Koi Security (hoje Palo Alto Networks), relatório ClawHavoc, fevereiro de 2026\.  
- Snyk, relatório ToxicSkills, 05/02/2026.  
- Trail of Bits, «The sorry state of skill distribution», 03/06/2026.  
- Vercel, changelog do skills.sh (20/01/2026 e 17/02/2026).  
- Matt Pocock, repositório mattpocock/skills, grill-me (versão de 25/02/2026).  
- Boris Cherny, Y Combinator Startup School, julho de 2026\.