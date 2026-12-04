# Estado do projeto

Atualizado em: 2026-12-04 por: agente (Claude Code)

## Mudança em andamento
Intent 0002 — tema escuro/claro, futurista e discreto (`intent/0002-tema-futurista/`), branch `feat/0002-tema-futurista`, rebaseada sobre `main` (0001 já mesclada no PR #1). Gates 0, 2 e 3 aceitos; incrementos 0 a 3 implementados. Falta: verifier em contexto novo, PR (precisa de autorização) e as verificações listadas em "Evidência 0002".

## Fase atual (0001)
Fase 4/5 — Build e testes. Gate 3 aceito (fe1f03f). Incrementos 0 e 1 implementados. O verifier devolveu FAIL; as correções estão feitas e testadas localmente. Falta: nova passada do verifier, push (precisa de autorização) e PR. CA-07 (Lighthouse) e CA-08 (Pages) pendentes. Escopo da v1: motor, 3D e trilha de camadas; CFOP (Cross/F2L, OLL e PLL) fica para incrementos seguintes, com plano próprio.

## Gates aceitos
| Gate | Artefato | Data | Quem aceitou | SHA |
|---|---|---|---|---|
| 0 | intent/0001-cubo-magico-tutorial/intent.md | 2026-12-04 | Enzo Santos (usuário da sessão; PO provisório) | 1757869 |
| 1 | Fundação do repositório (CLAUDE.md, hooks, REVIEW.md, Makefile, CI) | 2026-12-04 | Enzo Santos (usuário da sessão) | 19ccc63 |
| 2 | intent/0001-cubo-magico-tutorial/spec.md + docs/decisions/0001-stack-web-estatica.md | 2026-12-04 | Enzo Santos (usuário da sessão; PO provisório) | a2638ef |
| 3 | intent/0001-cubo-magico-tutorial/plan.md (incrementos 0 e 1), aceito ao sair do plan mode | 2026-12-04 | Enzo Santos (usuário da sessão) | fe1f03f |
| 0 (0002) | intent/0002-tema-futurista/intent.md | 2026-12-04 | Enzo Santos (usuário da sessão; PO provisório) | 69c4260 |
| 2 (0002) | intent/0002-tema-futurista/spec.md (sem ADR) | 2026-12-04 | Enzo Santos (usuário da sessão; PO provisório) | 88907e9 |
| 3 (0002) | intent/0002-tema-futurista/plan.md (incrementos 0 a 3), aceito ao sair do plan mode | 2026-12-04 | Enzo Santos (usuário da sessão) | 79f5848 |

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
- 2026-12-04 (0002): paleta grafite/prata com acento violeta, sem as cores do cubo (nem o branco dele); o cubo 3D mantém as cores reais.
- 2026-12-04 (0002): tema inicial escuro, botão para alternar, escolha lembrada em `localStorage` (premissa do agente, reversível).
- 2026-12-04 (0002): animação nas 4 frentes pedidas pelo PO; o agente recomendou não fazer o efeito 3D; fica com gatilho de remoção se o fps medido ficar abaixo de 30.
- 2026-12-04 (0002): caminho curto (spec enxuta, sem ADR, plano em plan mode). O push da 0002 foi autorizado pelo usuário.

## Perguntas pendentes
- Nomes de tech lead, code owner e release manager (bloqueia a revisão do PR na Fase 6, não a Fase 2).
- Data e responsável do teste de usabilidade.

## Ações pendentes do humano
- Reiniciar o Claude Code/app para o PATH enxergar o jq. Sem o jq no PATH, os hooks **não bloqueiam nada** (falham abertos). Status: pendente.
- Confirmar se o repositório remoto Desafio-SIC já existe e está vazio, e autorizar o push da branch. Status: pendente.
- Proteção de branch em main (PR obrigatório, aprovação do code owner, checks obrigatórios). Status: pendente.
- Ativar o GitHub Pages depois do primeiro build. Status: pendente.

## Bloqueios
- Nenhum.

## Evidência (último run local, 2026-12-04, após as correções do verifier)
- `npm run build`: `✓ built in 358ms`. `npm run lint`: sem saída. `npm run test`: `Test Files 15 passed (15)`, `Tests 172 passed (172)`.
- Verifier: FAIL na 1ª passada (lição 6 torcia cantos; corridas no Player; 3D sem reencaixe; progresso entre abas; aviso só na home). Todos reproduzidos por teste e corrigidos. Segunda passada ainda não feita.
- Navegador (painel do app, servidor do worktree): trocar de exemplo no meio da animação, pausar+tocar e recomeçar no meio do giro deixam texto, lista e cubo consistentes; evento `storage` atualiza lição e home; aviso de progresso ilegível aparece uma vez só em qualquer tela; sem erros no console.
- Aviso de privacidade implementado (rodapé).
- Não verificado: Lighthouse, leitor de tela, `prefers-reduced-motion` no navegador, celular real, CI no GitHub, Pages.

## Evidência 0002 (2026-12-04)
- Build, 227 testes e `eslint . --ignore-pattern ".claude/**"` passaram antes do rebase; números pós-rebase na seção de evidência final.
- Navegador (painel): os dois temas, botão alterna e grava `cubo-magico:tema`, cubo com cores reais iguais nos dois temas, 360 px sem rolagem horizontal e sem wireframe, sem erros de console.
- Lighthouse 13.7.0 (acessibilidade, home, build servido localmente, Chrome headless): **100 no tema escuro e 100 no claro** (o claro numa cópia descartável do build com o padrão trocado). Só a home foi medida, não as lições.
- Verifier (contexto novo, sobre o tip pré-rebase): sem bug que quebre requisito. Achados corrigidos: brilho também no foco de botões, selects e links (RF-10), detector de nomes de cor mais amplo, pares de contraste com `--suave`. Aceitos como estão: cinzas azulados abaixo de croma 0,10 (regra do plano), cap de 30 fps rende ~25 fps em telas de 75 Hz, `cube3d.ts` sem teste automatizado.
- **Não verificado:** tempo da transição (≤ 400 ms) e fps (≥ 30) — painel oculto, `requestAnimationFrame` quase parado; `prefers-reduced-motion` no navegador (só teste de CSS e de unidade); piscar na carga; Lighthouse; celular real.

## Próximos passos
1. Nova passada do verifier em contexto novo.
2. Humano autoriza o push; antes, `git fetch` e rebase sobre `origin/main` (dc8ee1b). PR pelo link (sem `gh`).
3. Atenção: a branch `feat/0002-tema-futurista` (outra sessão) também mexe em `app.ts`, `lesson-view.ts`, `styles.css` e `privacy.ts`; haverá conflito de merge.
4. Humano: nomes de tech lead/code owner/release manager, Pages, proteção de branch, data do teste de usabilidade.
