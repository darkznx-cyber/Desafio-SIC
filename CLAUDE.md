# Cubo Mágico — tutorial interativo

Web app em pt-BR que ensina a resolver o cubo 3x3 com um cubo 3D animado.
Trilhas: método de camadas (iniciante) e CFOP (avançado). Progresso salvo só no navegador.

## Fluxo
- Este repo segue a esteira SDLC AI-native (skill esteira-sdlc-ai-native). Estado atual em docs/STATE.md.
- Intenção, spec e plano de cada mudança ficam em intent/<id>-<slug>/.

## Commands
O `make` não existe no Windows: a fonte da verdade são os scripts do npm; o `Makefile` só chama o npm (o CI usa `make`).
- Build: `npm run build` (= `make build`) — saudável: `✓ built in ...ms` e saída 0
- Test: `npm run test` (= `make test`) — saudável: `Tests  N passed (N)`
- Lint: `npm run lint` (= `make lint`) — saudável: nenhuma saída e código 0
- Run: `npm run dev` (= `make run`) — serve em http://localhost:5173/Desafio-SIC/

## Conventions
- Stack: Vite + TypeScript + Three.js + Vitest + ESLint (ADR 0001); site estático no GitHub Pages, sem backend.
- Dependências com versão exata (sem `^`); typescript-eslint limita o TypeScript a < 6.1.
- Sem coleta de dados pessoais, sem analytics, sem conta de usuário. Só localStorage.
- Repositório público: nunca commitar segredos. Nunca push direto em main.
- Nunca editar teste para fazê-lo passar.

## Architecture
- `src/engine/`: motor do cubo (27 cubies, notação). TS puro, sem DOM. Fonte da verdade do estado.
- `src/content/`: lições e predicados (dados). Todo algoritmo novo precisa de teste de simulação.
- `src/ui/`: telas, Player, progresso (localStorage), cubo 3D (`cube3d.ts`, Three.js carregado sob demanda), tema escuro/claro (`tema.ts`, `movimento.ts`, pontos de luz em `particulas.ts`).
- `tests/`: testes transversais (sem URL externa, sem innerHTML/fetch).
- Convenção dos movimentos: U=+y, R=+x, F=+z; horário olhando para a face. Cores: base branca (D), topo amarelo (U).
- Render só com `textContent`/`el()` (`src/ui/dom.ts`); nunca `innerHTML`.
- Cores só por tokens nos dois blocos de tema de `src/styles.css`; nada de cor literal fora deles e nenhuma cor do cubo na interface (`tests/tema-css.test.ts` confere). O cubo 3D mantém as cores reais.
- Nunca editar à mão: `package-lock.json`, `dist/`.

## Verifying your work
- Rode build, test e lint antes de reportar qualquer tarefa como concluída e cole a saída.
- Se um teste falhar, corrija o código, não o teste.
