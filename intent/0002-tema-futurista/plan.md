# Plan: Tema escuro e claro, futurista e discreto (de spec.md 2026-12-04)

Contexto: a interface tem um só visual claro e genérico. A intent 0002 (Gate 0, cb0fe76) e a
spec enxuta (Gate 2, b5f7d3e) pedem dois temas por tokens, identidade grafite/prata/violeta sem
as cores do cubo, e animação discreta em quatro frentes. Este plano cobre os incrementos 0 a 3
mais a verificação. Branch: `feat/0002-tema-futurista`, empilhada sobre `feat/0001-cubo-magico-tutorial`.
Um PR no fim, commits pequenos, **teste primeiro** em cada passo. Ao aceitar, copio este plano
para `intent/0002-tema-futurista/plan.md`.

## Convenções técnicas (decididas aqui, usadas pelos testes)
- Atributo `data-tema` em `<html>`: `escuro` | `claro`. Sem atributo (script falhou), vale o
  escuro: o bloco de tokens é `:root, :root[data-tema='escuro']`.
- Chave `cubo-magico:tema`. Whitelist de dois literais, no módulo e no script inline.
- **Tokens só em hex** (`#rrggbb`, ou `#rrggbbaa` para translúcidos), nos dois blocos de tema.
  `--cena-brilho` é sempre `#rrggbb` (o `THREE.Color` não lê 8 dígitos). Tokens que não são cor
  (`--duracao-tema: 300ms`) ficam fora do teste de cor.
- **Regra de paleta (RF-06):** croma = (max−min)/255. Croma ≤ 0,10 é neutro; acima disso o
  matiz HSL precisa estar em **262°–300°** (violeta). Luminância relativa máxima de qualquer
  token: 0,93. **Refinado no build (inc. 1):** o branco do próprio cubo é `#f5f5f5` (luminância 0,91),
  então só o teto de 0,93 não o barra. Regra extra: cor com luminância > 0,80 precisa de croma ≥ 0,035
  (um tom visível); cinza claro sem tom é o branco do cubo. O teste prova que os 6 adesivos de
  `COR_DA_FACE` (inclusive o branco) são barrados. Faixa e limites ficam em `tests/ajudantes/cor.ts`.
- Valores iniciais candidatos (o **teste decide**; se um par falhar, ajusto o tom e registro):
  - escuro: fundo `#0f1117`, superfície `#181b24`, texto `#e6e8ef`, texto-suave `#a3a9ba`,
    borda `#2a2f3d`, borda-controle `#6b7389`, acento `#c084fc` (matiz 270°), texto-no-acento `#12091f`.
  - claro (ajustado no build, ver acima): fundo `#e1e4ee`, superfície `#eef0f8`, texto `#14161f`, texto-suave `#4a5063`,
    borda `#c4c8d6`, borda-controle `#6a7088`, acento `#7e22ce` (matiz 272°), texto-no-acento `#f5f0ff`.
  - Violeta `#a78bfa` foi descartado: matiz 255° fica perto do azul do cubo.
- Estados (RF-14): "concluída" = ✓ + texto em acento + borda em acento; aviso/erro = prefixo
  em texto ("Aviso:") + borda ardósia sobre superfície; nada de verde, amarelo ou vermelho.
- Contraste: 4,5:1 texto×fundo/superfície, texto-no-acento×acento, texto de estado×superfície;
  3:1 para `--borda-controle` e `--foco` contra fundo e superfície. `--borda` (decorativa) fica de fora.
- Movimento reduzido: um único ajudante `src/ui/movimento.ts` (`reduzirMovimento()` e
  `aoMudarMovimento(cb)`), usado por tema, cena e lição.

## Files that change
Novos:
- `src/ui/tema.ts` + `src/ui/tema.test.ts` — ler/validar/gravar/alternar/aplicar, classe de transição.
- `src/ui/movimento.ts` — `matchMedia('(prefers-reduced-motion: reduce)')` com guarda e listener.
- `src/ui/particulas.ts` + `src/ui/particulas.test.ts` — geração e avanço puros dos pontos de luz.
- `tests/tema-css.test.ts` — lê `src/styles.css` como texto: tokens, matiz, luminância, contraste,
  cor literal fora dos blocos, duração, reduced-motion, fundo ambiente.
- `tests/ajudantes/cor.ts` — hex→RGB/HSL, croma, luminância, razão WCAG (só testes).
- `tests/tema-dom.test.ts` (jsdom) — botão no cabeçalho e script inline do `index.html`.
Alterados:
- `src/styles.css` — tokens, transição, fundo ambiente, micro-interações, estados, palco 3D.
- `src/ui/app.ts` — botão de tema no cabeçalho e elemento `.fundo-ambiente` (via `el()`).
- `src/ui/cube3d.ts` — pontos atrás do cubo, loop leve, cores lidas do CSS, observa `data-tema`.
- `src/ui/lesson-view.ts` — só troca o `reduzirMovimento` local pelo ajudante (sem mudar comportamento).
- `src/ui/privacy.ts` — frase do tema. `index.html` — script inline.
- `CLAUDE.md` (Architecture: `tema.ts`; Conventions: "cores só por tokens em `styles.css`"),
  `docs/STATE.md`, `intent/0002-tema-futurista/plan.md`.
Reuso: `Armazenamento` e `obterArmazenamento` de `src/ui/progress.ts`; `el()` de `src/ui/dom.ts`;
padrão "armazenamento por parâmetro" do `criarProgresso`. Nenhuma dependência nova.

## Order of work

### Incremento 0 — fatia mínima ponta a ponta (alternar funciona)
1. Teste `tema.test.ts`: padrão `escuro`; lê `claro`; descarta `null`, `''`, `'Claro'`, `'<script>'`,
   JSON; sobrevive a `getItem`/`setItem` que lançam; `alternar` grava e atualiza `data-tema`;
   classe `tema-em-transicao` só durante a troca (timers falsos) e nunca no carregamento. (CA-03, CA-06)
2. `tema.ts` e `movimento.ts` até o teste passar.
3. `index.html`: script inline de uma linha. `tests/tema-dom.test.ts`: o script usa a mesma chave e
   os mesmos valores do módulo, não tem `http(s)://`, e executado em jsdom escolhe `claro` só para o
   literal `claro`. (CA-05)
4. `app.ts`: botão "Tema escuro" com `aria-pressed`, alvo de 44 px; teste de DOM: existe, alterna por
   clique e Enter/Espaço, `aria-pressed` acompanha. (CA-04)
5. `styles.css`: dois blocos de tokens mínimos que já trocam o visual. `privacy.ts` com a frase e teste
   (e "apagar progresso" não remove a chave de tema). (CA-10)
- Pronto quando: build, test e lint verdes com saída colada; no navegador o botão troca o tema e
  recarregar mantém.

### Incremento 1 — paleta, tokens e estados
1. Teste `tema-css.test.ts` (vermelho primeiro): extrai tokens por tema; falha com cor literal fora
   dos blocos, token fora da regra de matiz/croma, luminância > 0,93, par abaixo do contraste. (CA-01, CA-02, CA-09)
2. Migrar **todas** as cores de `styles.css` para tokens (inclui `.aviso`, `.selo`,
   `button.concluir`, `.palco`/`.cubo3d` gradiente, `.movimentos`); `color-scheme` por tema; aplicar a
   paleta final e ajustar tons até o teste passar.
3. Estados sem cor do cubo: ✓ concluída com texto; aviso com prefixo "Aviso:" em `app.ts` (e na
   lição, se houver). Teste confirma que o texto/ícone existe, não só cor.
- Pronto quando: `tema-css.test.ts` verde nos dois temas; revisão visual nos dois temas, 360 px sem
  rolagem horizontal.

### Incremento 2 — animação em CSS
1. Testes de CSS: `--duracao-tema` ≤ 400 ms; `@media (prefers-reduced-motion: reduce)` zera
   `animation` e `transition` **inclusive em `::before`/`::after`**; `.fundo-ambiente` com
   `aria-hidden` (teste de DOM) e `pointer-events: none`; rotação do wireframe ≥ 60 s; abaixo de
   40rem só a grade; oculto na impressão. (CA-06, CA-07)
2. Transição: regras sob `html.tema-em-transicao` (cor, fundo, borda, sombra, `--duracao-tema`).
3. Fundo ambiente: `.fundo-ambiente` fixo atrás do conteúdo; grade fina em pseudo-elemento maior que
   a janela deslocada por `transform` (compositor, sem repintar `background-position`); wireframe de
   cubo com 6 faces só de borda, `preserve-3d`, giro lento; máscara radial para esmaecer.
4. Micro-interações: brilho de borda (`box-shadow` com token translúcido) em `.trilha`, botões e links
   em `:hover` e `:focus-visible`/`:focus-within` sem esconder o anel de foco; entrada de `main > *`
   (opacidade + 6 px, ≤ 250 ms).
- Pronto quando: testes verdes; no navegador a troca de tema não pisca e o fundo não atrapalha a leitura.

### Incremento 3 — cena 3D
1. Teste `particulas.test.ts`: `gerarParticulas(n, semente)` é determinística; limita a 60; **todo `z` ≤ −3**
   (câmera em z=10,5; cubo ocupa |z| ≤ ~2,6); `avancarParticulas` mantém `z` ≤ −3 e os pontos dentro da caixa. (CA-08)
2. `particulas.ts` puro.
3. `cube3d.ts`: `THREE.Points` na `cena` (não na `raiz`, para ficar fixo na vista), `depthTest` ligado,
   `depthWrite` desligado, uma chamada de desenho; cor lida de `--cena-brilho` via `getComputedStyle(host)`;
   `MutationObserver` em `data-tema` atualiza a cor (sem recriar o cubo; desconectado em `destruir()`);
   loop em `requestAnimationFrame` limitado a 30 quadros/s, que para com `document.hidden` e com
   movimento reduzido (cena estática, desenhada uma vez). Sem WebGL nada muda (`criar` já devolve null).
4. **Não tocar** nos materiais dos adesivos nem no `COR_DA_FACE`; sem `AdditiveBlending`.
- Pronto quando: teste verde, e no navegador as 6 cores dos adesivos são iguais nos dois temas e a
  animação das lições segue idêntica.

### Fechamento
1. Verificação no navegador (abaixo), `CLAUDE.md` e `STATE.md` atualizados, cópia deste plano em
   `intent/0002-tema-futurista/plan.md`, subagente `verifier` em contexto novo.
2. Push e PR dependem de autorização (ações do humano).

## Risks
- **Mais arriscado: efeito 3D (inc. 3).** fps em celular fraco e distração. Mitigação: 60 pontos, 30
  fps, pausa fora da aba, estático com movimento reduzido. Gatilho de remoção: se o fps medido ficar
  abaixo de 30, o inc. 3 sai da intent (decisão do PO, já registrada).
- Contraste do violeta nos dois temas: por isso dois acentos (um por tema) e o teste decide.
- Regra de neutros (croma ≤ 0,10) deixa passar cinzas com leve tom azulado do grafite. É intencional;
  o limite está numa constante do teste, fácil de apertar.
- Piscar na carga: coberto pelo script inline e pelo bloco padrão em `:root`.
- `*::before` não é pego pelo seletor `*` da regra atual de movimento reduzido: o teste do inc. 2 cobre.
- jsdom não tem `matchMedia`: `movimento.ts` tem guarda, como já faz o `lesson-view.ts`.
- PR empilhado: se a 0001 mudar na revisão, rebase da 0002.
- O teste de build real (`no-external-urls`) já varre o `index.html`; o script inline não pode ter URL.

## Alternatives considered
- Tokens em TypeScript gerando o CSS: duas fontes da verdade e etapa de build extra. Descartado: o
  teste lê o CSS direto.
- `prefers-color-scheme` como padrão: o PO escolheu escuro sempre. O sistema claro não muda o padrão.
- Avisar a cena por callback do `tema.ts`: exigiria passar o tema por `app` → `lesson-view` →
  `Cubo3D`. `MutationObserver` em `data-tema` é mais simples e desacoplado. Descartado o callback.
- Pontos dentro de `raiz` ou com `AdditiveBlending`: poderiam cobrir ou tingir adesivos. Descartado.
- Animar `background-position` da grade: repinta a cada quadro. Descartado em favor de `transform`.
- Canvas 2D no fundo, View Transitions API, blur/`backdrop-filter`: mais peso ou suporte desigual.
  Descartados nesta intent.
- Botão com texto que muda ("Claro"/"Escuro"): conflita com nome acessível. Fica "Tema escuro" fixo
  com `aria-pressed`.

## Proof
- Por incremento: saída literal de `npm run build`, `npm run test`, `npm run lint`.
- Testes: CA-01, 02, 03, 04, 05, 06, 07 (CSS e DOM), 08 (pontos), 09, 10, 12.
- No navegador (painel do app): trocar tema com lição aberta, recarregar com `claro` salvo sem
  piscar, 6 cores dos adesivos idênticas nos dois temas (leitura de pixel por script), 360 px sem
  rolagem horizontal, fps com os pontos ligados (contador de `requestAnimationFrame`), captura de tela
  dos dois temas. Limitação: o painel pode limitar fps e não emula `prefers-reduced-motion`; essa parte
  fica coberta por teste de CSS e de unidade e eu **declaro** isso no STATE.
- Lighthouse (CA-11): precisa baixar e rodar uma ferramenta (`npx lighthouse`); **peço sua
  autorização antes**. Sem ela, checklist manual de teclado e contraste e nenhum número declarado.
- Subagente `verifier` em contexto novo antes do PR.

## Rollback
- Antes do merge: `git revert` por incremento (tudo é aditivo e local). O inc. 3 pode ser revertido
  sozinho sem afetar os temas.
- Depois do merge: reverter o PR no `main` e republicar (passo a passo em `docs/ops/rollback.md`). A
  chave `cubo-magico:tema` que sobrar no navegador de quem usou é inofensiva.

## Out of scope
Recolorir o cubo 3D, mais temas ou seletor de cores, mudar conteúdo/lições/motor, fonte ou recurso
externo, efeitos pesados na cena, telemetria do tema, sincronizar o tema entre abas, botão "restaurar
tema padrão". **Eu não** faço push sem autorização, não abro/aprovo/mergeio o PR e não ativo o Pages.

## Ações do humano neste ciclo
Autorizar o push das duas branches (a 0001 primeiro) e a ferramenta do Lighthouse; criar o PR da 0002
com base na branch da 0001; code owner revisar e fazer o merge; definir tech lead, code owner e release
manager (continuam em aberto).
