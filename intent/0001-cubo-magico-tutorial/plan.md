# Plan: Tutorial interativo do cubo mágico 3x3 (de spec.md 2026-12-04)

Escopo deste plano: **incremento 0 (walking skeleton) e incremento 1 (v1: motor + cubo 3D + trilha de camadas)**.
Incrementos 2 (CFOP Cross/F2L) e 3 (OLL e PLL completos) ganham plano próprio, depois da v1 no ar (spec, preocupação 1).
Branch única do ciclo: `feat/0001-cubo-magico-tutorial` (já existe, 5 commits de docs/fundação). Um PR no fim.

## Convenções técnicas (decididas aqui, usadas pelos testes)
- Eixos: U=+y, D=-y, R=+x, L=-x, F=+z, B=-z. Giro sem apóstrofo = sentido horário olhando para a face.
- Cores (ajustado na implementação): base branca (D), topo amarelo (U), F verde, B azul, R laranja, L vermelho.
- **Modelo único de estado = 27 cubies** com posição inteira (x,y,z ∈ {-1,0,1}) e matriz de rotação 3x3 inteira.
  Um movimento gira em 90° os cubies da camada. O mesmo modelo alimenta o motor, os testes e o Three.js
  (a posição e a rotação de cada mesh vêm direto do estado), o que elimina a classe de bugs "3D diferente do motor".
  `toFacelets()` exporta os 54 adesivos para testes legíveis.
- Notação suportada: `U D L R F B` com `'` e `2`. Qualquer outra coisa lança `NotationError`.
- Versões das dependências: fixadas **exatas** (sem `^`), conferidas com `npm view` na hora [Validar]; `package-lock.json` versionado.
- Node 24 (o da máquina) também no CI. Fonte da verdade dos comandos: scripts do npm; o `Makefile` é só uma casca (decisão do PO: o `make` não existe no Windows).

## Files that change
Novos:
- `package.json`, `package-lock.json`, `tsconfig.json` (strict), `vite.config.ts` (base `/Desafio-SIC/`, config do Vitest), `eslint.config.js`, `index.html`
- `src/main.ts`, `src/styles.css`
- `src/engine/{notation,cube}.ts` + `src/engine/*.test.ts`
- `src/content/layers.ts` + `src/content/layers.test.ts`
- `src/ui/{app,lesson-view,player,cube3d,transform3d,animacao,descricao,progress,privacy}.ts` (os controles ficam em `lesson-view.ts`, sem `controls.ts`) + testes de progresso (inclusive entre abas), do Player (concorrência), do planejador de animação e de `transform3d`
- `tests/no-external-urls.test.ts`
- `.github/workflows/pages.yml`, `docs/ops/rollback.md`
Alterados:
- `Makefile` (alvos reais chamando npm), `.github/workflows/ci.yml` (setup-node, `npm ci`, `npm audit`), `.gitignore` (`node_modules/`, `dist/`), `CLAUDE.md` (Commands com exemplo de saída saudável, Architecture), `docs/STATE.md`, `intent/0001-cubo-magico-tutorial/plan.md` (esta cópia, ao aceitar)

## Order of work

### Incremento 0 — Walking skeleton
1. Projeto Vite + TS + Vitest + ESLint mínimo; uma página com o título; `src/engine/cube.ts` com só `createSolved()` e `isSolved()`; um teste ("cubo novo está resolvido").
2. Scripts: `build` = `tsc --noEmit && vite build`, `test` = `vitest run`, `lint` = `eslint .`, `dev` = `vite`. `Makefile`: `build/test/lint/run` chamam `npm run ...`.
3. `ci.yml` com `actions/setup-node` + `npm ci` antes de `make build/lint/test`.
4. Atualizar `CLAUDE.md` (Commands). Commit.
- Pronto quando: `npm run build`, `npm run test`, `npm run lint` verdes **com saída colada**, e `npm run dev` serve a página. CI verde só se verifica depois do push (ação do humano, abaixo).

### Incremento 1 — v1 (cada sub-passo é um commit; teste primeiro)
- **1a Motor.** `parse()`, `applyMove/applyMoves`, `invert()`, `isSolved()`, `toFacelets()`. Testes:
  cada movimento ×4 = identidade; movimento + inverso = identidade; `(R U R' U')×6` = identidade;
  `R` leva a coluna direita da frente (verde) para a face de cima; `R2 = R R`; notação inválida lança `NotationError`;
  embaralhamento fixo não é resolvido e a sequência inversa resolve. (CA-01)
- **1b Conteúdo das camadas.** 7 lições em arquivo de dados (`id`, `titulo`, `objetivo`, `passos[{texto, preparo, movimentos}]`, `metaAtingida(estado)`).
  Algoritmos candidatos (o **teste decide**; se um falhar, troco por alternativa conhecida e registro no PR):
  cruz da 1ª camada (intuitivo: demonstrar inserção de uma aresta); cantos da 1ª camada `R U R' U'` (repetido; **mudou** do candidato `R' D' R D`: esse gira o canto dentro do encaixe, e o caso real é o canto no topo, em cima do encaixe; ver nota abaixo);
  2ª camada `U R U' R' U' F' U F` e `U' L' U L U F U' F'`; cruz da última camada `F R U R' U' F'`;
  orientar cantos `R U R' U R U2 R'`; posicionar cantos `R' F R' B2 R F' R' B2 R2` (3-ciclo de cantos; trocado após o verifier achar que o candidato original torcia cantos); posicionar arestas `R U' R U R U R U' R' U' R2`.
  Teste por lição: parte do estado de `preparo`, afirma `!metaAtingida(antes)` e `metaAtingida(depois)` e que o que já estava pronto continua pronto. (CA-03)
- **1c Cubo 3D.** `cube3d.ts`: 27 cubies com adesivos coloridos, câmera orbitável, animação de giro de camada (pivô temporário, 90°, `requestAnimationFrame`), no fim "encaixa" posição/rotação dos meshes nas do estado do motor.
  Three.js carregado com `import()` dinâmico (carga inicial leve). Sem WebGL: mostra só o texto e a notação. Função pura `transformsDoEstado(estado)` testada contra o motor após cada algoritmo das lições. (CA-02)
- **1d Controles.** play, pausa, passo, voltar, velocidade; girar a visão por mouse, toque e teclado (setas); `prefers-reduced-motion` ⇒ giro instantâneo.
- **1e Interface.** Home com duas trilhas (CFOP aparece como "em breve", sem lições); tela de lição com texto curto (pt-BR), notação, texto `aria-live` descrevendo o movimento atual; progresso em `localStorage` (`{versao, concluidas}` validado, falha ⇒ aviso e segue sem salvar), porcentagem por trilha, "apagar meu progresso"; aviso de privacidade; foco visível, contraste AA, layout de 360 px. Tudo renderizado com `textContent`. (CA-05, CA-07)
- **1f Verificações transversais.** `tests/no-external-urls.test.ts` (falha se `dist/` tiver URL externa carregável). (CA-06)
- **1g Publicação.** `.github/workflows/pages.yml` (build + deploy no push em `main`), `docs/ops/rollback.md`, `CLAUDE.md` e `STATE.md` atualizados. (CA-08 só depois que o humano ativar o Pages.)

**Nota de execução (1b, 2026-12-04):** os casos da lição 2 (canto no topo com a cruz pronta, nas 3 orientações) foram achados por busca em força bruta e o teste prova que o canto só encaixa com 1, 3 e 5 repetições. Os demais algoritmos candidatos passaram no teste sem troca.

**Notas de execução (1c a 1g, 2026-12-04):**
- O motor devolvia `-0` em posições e rotações; o teste de animação (CA-02) achou, e a correção foi no motor (`cube.ts`), com teste próprio.
- `tests/no-external-urls.test.ts` faz o **build real** numa pasta temporária (`vite build` programático) e varre o resultado; também prova que falha quando entra uma URL externa. Exigiu `@types/node` 24.19.4 (só dev, versão fixada).
- Novos arquivos além do plano: `src/content/colors.ts`, `src/content/predicados.ts`, `src/ui/{animacao,descricao,dom,player}.ts` (+ testes) e `.claude/launch.json` (preview local).
- `vite.config.ts`: `chunkSizeWarningLimit: 800`, porque o Three.js (~740 kB, 187 kB comprimido) fica num bloco tardio.
- Não cumprido nesta fase: Lighthouse de acessibilidade (CA-07) e CA-08 (depende do humano ativar o Pages).

## Risks
- **Mais arriscado: sinal da rotação + sincronia motor/3D (1a, 1c).** Mitigação: fatos conhecidos como teste (coluna do `R`, ordem 6 do `R U R' U'`) e o 3D ler o transform direto do estado.
- 40 minutos não cobrem a v1 inteira com qualidade: se estourar, cortes na ordem: (1) velocidade ajustável e voltar, (2) lições 6 e 7 viram "em breve", (3) teste de URLs externas fica para o PR seguinte. Cada corte é seu (PO), não meu.
- Algoritmo candidato errado: o teste de 1b pega; a didática continua sem revisor (pergunta aberta da spec).
- Three.js pesado em celular fraco: import dinâmico; medir depois.
- `npm audit` pode falhar por vulnerabilidade transitiva: triar antes de bloquear.
- Histórico: o remoto `main` já tem um commit (`dc8ee1b`) sem relação com o nosso. Antes do push, `git fetch` e rebase da branch sobre `origin/main` (conflito possível em `.gitignore`/`README`, resolvo sem apagar nada seu).
- Hooks falham abertos se o `jq` não estiver no PATH (reiniciar o app).
- Windows: `.gitattributes` já força LF nos `.sh`.

## Alternatives considered
- Estado como 54 adesivos com tabelas de permutação: simples de testar, mas o 3D teria de converter para cubies (duas fontes de verdade). Descartado.
- Uma branch e um PR por sub-passo: mais revisável, mas o roteiro do exercício pede uma branch e um PR só. Mantido o roteiro; commits pequenos substituem.
- Instalar `make` no Windows: descartado pelo PO em favor da casca fina sobre npm.
- CSS 3D sem Three.js: descartado no ADR 0001.

## Proof
- Inc. 0: saída literal de `npm run build`, `test`, `lint`; `npm run dev` abre a página; CI verde no PR.
- Inc. 1: todos os testes acima passando (CA-01, 02, 03, 05, 06); verificação manual no navegador (Browser pane): 3D anima, lição navega por teclado, recarregar mantém o progresso, JSON inválido no `localStorage` mostra aviso, 360 px, `prefers-reduced-motion`; Lighthouse de acessibilidade ≥ 90 (CA-07); subagente `verifier` em contexto novo antes do PR.

## Rollback
- Antes do merge: `git revert` dos commits do incremento (nada público). Inc. 0 só se reverte junto com o PR inteiro, porque o `Makefile` antigo falha de propósito e deixaria o CI vermelho.
- Depois do merge: reverter o PR no `main`; o `pages.yml` republica a versão anterior. Passo a passo em `docs/ops/rollback.md`.

## Out of scope
CFOP (lições e casos OLL/PLL) e F2L (incrementos 2 e 3); teste de usabilidade (pós-lançamento); solver, cronômetro, simulador livre, outros cubos, PWA, contas, analytics; **eu não** faço push sem autorização, não abro/aprovo/mergeio o PR e não ativo o Pages nem a proteção de branch (ações do humano).

## Ações do humano neste ciclo
Autorizar o push da branch; criar o PR pelo link (o `gh` não está instalado); code owner revisar e fazer o merge; ativar o Pages (Settings → Pages → Source: GitHub Actions) e a proteção de `main`.


## Atualização pós-verifier (2026-12-04)
O verifier devolveu FAIL (cantos da lição 6 torcidos, corridas no Player, cubo 3D sem reencaixe ao trocar de exemplo, progresso sobrescrito entre abas, aviso de progresso ilegível só na home). Correções, cada uma com teste que falhava antes (commit 7df3e93):
- `layers.cadeia.test.ts` (lições 4–7 encadeadas) e `layers.completude.test.ts` (BFS prova que os algoritmos alcançam os 7.776 casos da última camada).
- `src/ui/transform3d.ts`: matemática do Three.js testada contra o motor sem WebGL.
- `tests/urls.ts`: detectores testados (URLs externas, fetch/innerHTML etc.).
- `Player` com token de geração e `descartar()`; `progress` com `recarregar()`/`assinar()` e evento `storage`.
