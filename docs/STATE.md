# Estado do projeto

Atualizado em: 2026-12-04 por: agente (Claude Code)

## Fase atual
Fase 4/5 — Build e testes. Gate 3 aceito (fe1f03f). Incrementos 0 e 1 (1a a 1g) implementados e commitados na branch; falta o verifier em contexto novo, o push (precisa de autorização) e o PR. CA-07 (Lighthouse) e CA-08 (Pages) pendentes.

## Gates aceitos
| Gate | Artefato | Data | Quem aceitou | SHA |
|---|---|---|---|---|
| 0 | intent/0001-cubo-magico-tutorial/intent.md | 2026-12-04 | Enzo Santos (usuário da sessão; PO provisório) | 1757869 |
| 1 | Fundação do repositório (CLAUDE.md, hooks, REVIEW.md, Makefile, CI) | 2026-12-04 | Enzo Santos (usuário da sessão) | 19ccc63 |
| 2 | intent/0001-cubo-magico-tutorial/spec.md + docs/decisions/0001-stack-web-estatica.md | 2026-12-04 | Enzo Santos (usuário da sessão; PO provisório) | a2638ef |
| 3 | intent/0001-cubo-magico-tutorial/plan.md (incrementos 0 e 1), aceito ao sair do plan mode | 2026-12-04 | Enzo Santos (usuário da sessão) | fe1f03f |

## Papéis
Briefing inicial: "ninguém acumula função". Ao pedir os nomes, só um foi informado.
- Dono do repositório: Enzo Santos (GitHub: darkznx-cyber) — https://github.com/darkznx-cyber/Desafio-SIC
- PO: Enzo Santos (provisório, aceitou o Gate 0)
- Tech lead: a definir
- Code owner: a definir (precisa ser outra pessoa que não quem abre o PR; ver ação pendente)
- Release manager: a definir
- Donos de política: não há

## Premissas e respostas
- 2026-12-04: produto → tutorial interativo do cubo 3x3 com cubo 3D animado; trilhas de camadas (iniciante) e CFOP (avançado); pt-BR (premissa do agente, não contestada).
- 2026-12-04: público → qualquer pessoa, de todas as idades.
- 2026-12-04: tipo → exercício que será um projeto real, em equipe. Não é da Positivo: padrões e aprovações prévias da Positivo não se aplicam.
- 2026-12-04: progresso → só no navegador (localStorage), sem conta, sem backend e sem dados pessoais.
- 2026-12-04: plataforma → web app no GitHub Pages, repositório público, CI com GitHub Actions.
- 2026-12-04: escopo → só tutorial guiado 3x3; sem solver, sem cronômetro, sem simulador livre.
- 2026-12-04: sucesso → teste de usabilidade (3 a 5 pessoas) + progresso local visível no app.
- 2026-12-04: prazo → primeira versão no ar em até 40 minutos. O agente sinalizou que não cabe tudo.
- 2026-12-04: custo → zero (premissa do agente, não contestada).
- 2026-12-04: ritmo → seguir o que o roteiro do modo exercício recomenda (fases encurtadas, 1 branch, 1 PR, sem --com-skill).
- 2026-12-04: CFOP → a primeira versão inclui Cross, F2L, OLL e PLL (decisão do usuário). Risco de prazo sinalizado no intent.
- 2026-12-04: remoto → https://github.com/darkznx-cyber/Desafio-SIC (registrado como `origin`; nenhum push feito).
- 2026-12-04: didática das lições → a própria equipe (Enzo e time) vai revisar (resposta do usuário durante a Fase 4). Fecha a pergunta aberta da spec sobre revisor didático.
- 2026-12-04: `make` ausente no Windows → Makefile fino sobre scripts npm (decisão do PO no plan mode). Gate 3 aceito ao aprovar o plano.
- 2026-12-04: TypeScript fixado em 6.0.3, não na 7.x, porque o typescript-eslint 8.74.0 exige TS < 6.1.0.
- 2026-12-04: jq instalado pelo usuário (winget). Os 2 hooks foram testados com entrada simulada: bloqueiam deploy em produção e edição de `.env`, e deixam passar comandos e arquivos normais.

## Perguntas pendentes
- Nomes de tech lead, code owner e release manager (bloqueia a revisão do PR na Fase 6, não a Fase 2).
- Data e responsável do teste de usabilidade.
- Aviso de privacidade no app.

## Ações pendentes do humano
- Reiniciar o Claude Code/app para o PATH enxergar o jq. Sem o jq no PATH, os hooks **não bloqueiam nada** (falham abertos). Status: pendente.
- Confirmar se o repositório remoto Desafio-SIC já existe e está vazio, e autorizar o push da branch. Status: pendente.
- Proteção de branch em main (PR obrigatório, aprovação do code owner, checks obrigatórios). Status: pendente.
- Ativar o GitHub Pages depois do primeiro build. Status: pendente.

## Bloqueios
- Nenhum.

## Evidência (último run local, 2026-12-04)
- `npm run build`: ok (tsc + vite). `npm run lint`: limpo. `npm run test`: 8 arquivos, 125 testes passando. `npm audit --omit=dev`: 0 vulnerabilidades.
- Navegador (painel do app): 3D anima, 20 movimentos tocam até o fim, progresso persiste após recarregar, JSON corrompido mostra aviso sem injetar HTML, 360 px sem rolagem horizontal, só requisições a localhost.
- Não verificado: Lighthouse de acessibilidade, leitor de tela, `prefers-reduced-motion` no navegador (coberto só por teste unitário), celular real, CI no GitHub.

## Próximos passos
1. Gate 1: humano confirma a fundação.
2. Fase 2: `spec.md` em plan mode, com RF, critérios de aceite, preocupações e no máximo 1 ADR (a stack).
3. Fase 3: `plan.md` com dois incrementos (0 = walking skeleton, 1 = funcionalidade).
