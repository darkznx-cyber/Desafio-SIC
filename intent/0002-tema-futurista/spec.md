# Spec: Tema escuro e claro, futurista e discreto (de intent.md 2026-12-04)

Spec enxuta (caminho curto do ciclo por feature): só o que muda em relação à 0001. Tudo que a
0001 já garante (motor, lições, progresso, RF-08 sem rede externa, 360 px) continua valendo e
não é repetido aqui.

## Resumo
A interface ganha dois temas, **escuro (padrão)** e **claro**, definidos por tokens de cor em
CSS, com identidade futurista e discreta: grafite e prata com um único acento violeta. Um botão
no cabeçalho alterna o tema e a escolha fica no aparelho. A animação aparece em quatro frentes
(troca de tema, fundo ambiente, micro-interações, efeito leve atrás do cubo 3D) e some com
`prefers-reduced-motion`. A paleta da interface não usa as cores do cubo; o cubo 3D das
lições continua com as cores reais.

## Requisitos funcionais
- RF-01: A interface tem dois temas, `escuro` e `claro`, definidos só por **tokens de cor**
  (variáveis CSS) em dois blocos de `src/styles.css`. Fora desses blocos não há nenhuma cor
  literal (hex, `rgb()`, `hsl()` ou nome de cor, exceto `transparent` e `currentColor`).
- RF-02: O tema ativo vive em `data-tema` no elemento `<html>`. Sem preferência salva, o tema é
  **escuro**, independentemente do tema do sistema.
- RF-03: Um botão no cabeçalho alterna os temas. É operável por teclado, tem alvo de 44 px,
  nome acessível ("Tema escuro") e `aria-pressed` que reflete o estado (pressionado = escuro).
- RF-04: A escolha é gravada em `localStorage` na chave `cubo-magico:tema` com o valor `escuro`
  ou `claro`. Valor ausente, inválido ou adulterado vira `escuro`. Se o `localStorage` falhar,
  o tema vale só na sessão e o app não mostra erro.
- RF-05: O tema salvo é aplicado **antes da primeira pintura** (sem piscar no tema errado), por
  um script inline curto no `<head>`, sem rede.
- RF-06: **Paleta sem as cores do cubo.** Todo token de cor é neutro (croma baixo) ou tem matiz
  violeta (faixa definida no plano, de 262° a 300° em HSL). Nenhum token cai nos matizes
  vermelho, laranja, amarelo, verde ou azul, e nenhum é branco puro: o tema claro usa
  névoa/prata (luminância relativa máxima 0,93).
- RF-07: **Contraste.** Em ambos os temas: texto sobre fundo e sobre superfície, texto do botão
  sobre o acento e texto de estado atendem 4,5:1; borda de controle e anel de foco atendem 3:1
  contra o fundo. Os pares conferidos ficam listados no teste.
- RF-08: **Transição de tema.** Ao alternar, fundos, textos e bordas mudam em até 300 ms
  (duração em um token) e nunca passam de 400 ms. Não há transição no carregamento da página.
- RF-09: **Fundo ambiente** em CSS puro: grade fina e um wireframe de cubo translúcido girando
  bem devagar (volta completa em 60 s ou mais), atrás do conteúdo. É decorativo
  (`aria-hidden`), não intercepta toque nem mouse, não gera rolagem e, abaixo de 40rem, mostra
  só a grade.
- RF-10: **Micro-interações:** brilho fino de borda em cartões das trilhas, botões e links ao
  passar o mouse e ao receber foco (o anel de foco do RF-07 continua visível), e entrada suave
  (fade e deslocamento curto, até 250 ms) do conteúdo ao trocar de tela.
- RF-11: **Cena 3D.** O palco do cubo segue o tema (fundo por tokens). Atrás do cubo, um
  conjunto pequeno de pontos de luz (no máximo 60, uma única chamada de desenho) deriva
  devagar, na cor do token de brilho. Os pontos ficam sempre **atrás** do plano do cubo na
  visão da câmera, nunca sobre ele, e **nenhuma cor de adesivo muda** com o tema. Quando o tema
  muda com uma lição aberta, a cena atualiza sem recriar o cubo.
- RF-12: **Movimento reduzido.** Com `prefers-reduced-motion: reduce`: sem animação CSS, sem
  transição, sem loop dos pontos (a cena é desenhada estática, sem os pontos animados) e sem
  rotação do wireframe. A troca de tema continua funcionando, sem transição. A mudança de
  preferência do sistema é percebida sem recarregar.
- RF-13: **Economia.** O loop dos pontos corre no máximo a 30 quadros por segundo, para quando
  a aba fica oculta e não roda sem WebGL. Sem WebGL, o app se comporta como na 0001.
- RF-14: **Estados sem cor do cubo:** "concluída", aviso e erro deixam de usar verde e amarelo.
  São indicados por **ícone/texto e borda** em tons de violeta e ardósia; a informação nunca
  depende só da cor.
- RF-15: **Privacidade:** o aviso de privacidade ganha uma frase dizendo que a escolha de tema
  também fica só no aparelho. "Apagar meu progresso" não apaga o tema (é preferência, não
  progresso).

## Requisitos não funcionais
- Segurança: o valor lido do `localStorage` é tratado como não confiável: só os literais
  `escuro` e `claro` são aceitos, no código e no script inline. Render só com
  `textContent`/`el()`, nunca `innerHTML`.
- Privacidade e dados: a chave de tema não é dado pessoal. Nenhum dado novo sai do aparelho,
  sem analytics sobre o tema.
- Desempenho: cena a 30 fps ou mais em celular médio com os pontos ligados (meta da 0001
  mantida); sem custo extra no carregamento inicial sem o 3D além de CSS e menos de 1 KB de JS;
  o pacote do Three.js não muda.
- Acessibilidade: o piso da 0001 continua (teclado, foco visível, 44 px, 360 px).
- Custo: zero. Sem dependência nova, sem fonte externa, sem imagem externa (RF-08 da 0001).

## Critérios de aceite
- CA-01 (RF-01, RF-06): teste lê `src/styles.css`, extrai os tokens dos dois temas e falha se
  houver cor literal fora dos blocos de tema ou se algum token violar a regra de matiz e de
  não ser branco puro.
- CA-02 (RF-07): teste calcula a razão de contraste WCAG dos pares listados em ambos os temas e
  falha abaixo de 4,5:1 (texto) ou 3:1 (borda e foco).
- CA-03 (RF-02, RF-04): testes de unidade do módulo de tema: padrão `escuro`; lê `claro`
  salvo; descarta valor inválido, vazio e malicioso; sobrevive a `getItem`/`setItem` que lançam
  erro; alternar grava a chave e atualiza `data-tema`.
- CA-04 (RF-03): teste de DOM (jsdom) confirma que o botão existe no cabeçalho, alterna por
  clique e por Enter/Espaço, e que `aria-pressed` e o nome acessível acompanham o tema.
- CA-05 (RF-05): teste confirma que o `index.html` tem o script inline, que ele usa a mesma
  chave e os mesmos valores do módulo de tema e que não contém `http(s)://`. Verificação no
  navegador: recarregar com `claro` salvo não pisca o escuro.
- CA-06 (RF-08, RF-12): teste de CSS confirma a duração de transição ≤ 400 ms e que a regra de
  `prefers-reduced-motion` zera animação e transição. Teste do módulo de tema confirma que a
  classe de transição só existe durante a troca, nunca no carregamento.
- CA-07 (RF-09): teste de CSS confirma `aria-hidden`/`pointer-events: none` do fundo e a
  duração da rotação do wireframe ≥ 60 s. No navegador, a 360 px não há rolagem horizontal.
- CA-08 (RF-11, RF-13): teste da função pura que gera os pontos (determinística por semente)
  prova: no máximo 60 pontos, todos atrás do plano do cubo. Verificação no navegador: as 6 cores
  dos adesivos iguais nos dois temas e fps medido (30 ou mais) com os pontos ligados.
- CA-09 (RF-14): teste confirma que os tokens de estado respeitam o CA-01 e que a marca
  "concluída" tem texto/ícone, não só cor.
- CA-10 (RF-15): teste confirma a frase nova no aviso de privacidade e que "apagar" não remove
  a chave de tema.
- CA-11 (métrica 4 da intent): pontuação de acessibilidade do Lighthouse de 90 ou mais nos dois
  temas, no build servido localmente. Se a ferramenta não rodar no ambiente, vira checklist
  manual (teclado e contraste) e o registro vai ao `docs/STATE.md`, sem declarar o número.
- CA-12 (regressão): `npm run build`, `npm run test` e `npm run lint` verdes, incluindo o teste
  existente de URLs externas.

## Casos de borda
Tema do sistema claro com o app em escuro por padrão; valor adulterado na chave; `localStorage`
bloqueado (modo privado); troca de tema com uma lição aberta e animação em andamento; duas abas
abertas com temas diferentes (vale o último salvo na próxima carga, sem sincronização);
usuário com movimento reduzido; WebGL indisponível; celular fraco (wireframe some, só grade);
modo de alto contraste do sistema e impressão (não pioram: sem fundo ambiente na impressão).

## Arquitetura
Sem camada nova. Mudanças:
- **CSS (`src/styles.css`):** tokens por tema (`:root[data-tema='escuro']` e
  `:root[data-tema='claro']`), `color-scheme` por tema, transições, fundo ambiente,
  micro-interações e a regra de movimento reduzido, tudo no mesmo arquivo.
- **`src/ui/tema.ts` (novo):** lógica pura de tema (ler, validar, gravar, alternar, aplicar em
  `data-tema`, avisar quem escuta). Recebe o armazenamento e o documento por parâmetro, como o
  `progress.ts`, para testar sem navegador.
- **`tests/ajudantes/cor.ts` (novo, só para testes):** conversão de cor, matiz, croma e razão
  de contraste WCAG. Não entra no pacote do app.
- **`src/ui/app.ts`:** botão de tema no cabeçalho e o elemento decorativo do fundo ambiente,
  criados com `el()`.
- **`src/ui/cube3d.ts`:** grupo de pontos atrás do cubo, loop leve com limite de quadros e
  pausa fora da aba, e um método para atualizar as cores a partir dos tokens. A cor do brilho é
  lida do CSS (`--cena-brilho`) para haver uma só fonte da verdade. A geração dos pontos é uma
  função pura em arquivo próprio, testável.
- **`index.html`:** script inline de poucas linhas que aplica o tema salvo antes da pintura.
- **`src/ui/privacy.ts`:** frase nova.

Fluxo: carga → script inline define `data-tema` → app monta o botão com o estado atual → clique
alterna, grava e dispara a atualização da cena aberta.

## Stack proposta
Nenhuma mudança: CSS, TypeScript e Three.js já existentes. Sem dependência nova, sem ADR (não
há decisão arquitetural). A escolha de manter o script inline em vez de módulo é só para
evitar o piscar no carregamento (RF-05) e fica registrada aqui.

## Modelo de dados
Preferência de tema: `{ chave: 'cubo-magico:tema', valor: 'escuro' | 'claro' }` em
`localStorage`. Classificação: **não pessoal**. Estrutura do progresso da 0001 não muda.

## Ameaças e mitigações
- Valor adulterado na chave de tema: whitelist de dois literais; nada do valor é inserido no
  DOM, só escolhe entre dois atributos fixos.
- Script inline: tem poucas linhas, sem entrada externa e sem rede; o teste do CA-05 impede URL
  nele. O projeto não define CSP; se um dia definir, o script precisará de hash.
- Dependência nova: nenhuma.
- Efeito 3D alterando cor de adesivo e ensinando a cor errada: pontos só atrás do plano do cubo
  (CA-08) e materiais dos adesivos intocados pelo código de tema.
- Movimento excessivo (vestibular, convulsões): amplitude baixa, sem flash, sem piscar acima de
  3 vezes por segundo e desligado com movimento reduzido.

## Observabilidade
Nenhuma telemetria. Erros de leitura do tema não aparecem na tela e não são enviados; o app
cai no padrão escuro.

## Estratégia de testes
Base larga de testes de unidade e de CSS lido como texto (CA-01, CA-02, CA-03, CA-06, CA-07,
CA-08, CA-09, CA-10), poucos testes de DOM em jsdom (CA-04, CA-05) e verificação manual no
painel do navegador para o que teste não cobre (piscar na carga, fps, cores dos adesivos, 360
px, Lighthouse). Sem evals: o produto não tem IA. Teste primeiro, depois a implementação.
Casos sintéticos: valores `null`, `''`, `'Claro'`, `'<script>'`, JSON e armazenamento que lança
erro.

## Deploy e rollback
Ambiente único: GitHub Pages, publicado do `main` por Actions depois do merge, com autorização
nomeada do release manager (R7). O PR da 0002 fica **empilhado** sobre o da 0001: só chega ao
`main` depois dele. Rollback: reverter o merge do PR da 0002 e republicar; a mudança é aditiva
e a chave `cubo-magico:tema` sobrando no navegador de quem usou é inofensiva.

## Riscos
- Efeito 3D (RF-11) é o maior risco: desempenho em celular fraco e distração. Mitigação:
  orçamento de 60 pontos, 30 fps, pausa fora da aba, remoção fácil. Se o fps medido ficar
  abaixo de 30, o efeito sai desta intent.
- Paleta restrita a neutros e violeta pode deixar estados pouco distinguíveis. Mitigação:
  ícone, texto e borda (RF-14).
- Contraste AA do violeta nos dois temas pode exigir dois tons de acento (um por tema).
- PR empilhado: se o PR da 0001 mudar na revisão, o da 0002 precisa de rebase.
- Fundo ambiente e blur custam bateria; por isso grade fina em CSS puro, sem `filter` pesado.

## Áreas de preocupação
1. **Efeito 3D contra a recomendação do agente.** O PO manteve (decisão de 2026-12-04). Opção A:
   manter com orçamento baixo e gatilho de remoção (recomendado). Opção B: tirar agora e
   deixar o fundo e as micro-interações carregarem a identidade. Segue a opção A.
2. **Cores de estado.** Proposta (RF-14): ícone, texto e borda em violeta/ardósia, sem verde,
   amarelo nem vermelho. Alternativa: manter um verde "discreto" só para "concluída", fora da
   regra de paleta. Recomendo seguir a regra, pois "concluída" já leva texto e ícone.
3. **Fundo ambiente.** Proposta: grade fina mais wireframe translúcido (RF-09), só grade no
   celular.
4. **"Apagar meu progresso" e tema.** Proposta: não apaga o tema (RF-15). Alternativa: botão
   separado "restaurar tema padrão". Fora do escopo por ora.
5. **Lighthouse** pendente desde a 0001: se o ambiente não rodar, a pontuação não será
   declarada (CA-11).

## Open questions
- Faixa exata de matiz violeta e limites de croma dos neutros: fecho no plano, com os valores
  reais dos tokens e a prova de contraste.
- Os mesmos papéis em aberto da 0001 (tech lead, code owner, release manager) continuam
  bloqueando a revisão do PR.
