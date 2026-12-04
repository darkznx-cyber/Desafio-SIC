# Spec: Tutorial interativo do cubo mágico 3x3 (de intent.md 2026-12-04)

## Resumo
Site estático em pt-BR com cubo 3D animado e lições em duas trilhas: método de camadas
(iniciante) e CFOP (avançado). Progresso salvo só no navegador. Sem backend, sem conta,
sem dado pessoal, sem rede externa em runtime.

## Requisitos funcionais
- RF-01: O motor de cubo aplica movimentos em notação padrão (`U D L R F B`, com `'` e `2`)
  sobre um cubo 3x3 e diz se ele está resolvido. Rejeita notação inválida com erro claro.
- RF-02: Um cubo 3D renderiza o estado do motor e anima cada movimento, com play, pausa,
  passo a passo, voltar e velocidade ajustável. Dá para girar a visão com mouse, toque ou teclado.
- RF-03: A trilha **Camadas** tem 7 lições em ordem (cruz da 1ª camada, cantos da 1ª camada,
  2ª camada, cruz da última camada, orientar cantos, posicionar cantos, posicionar arestas).
  Cada lição explica o objetivo em texto curto e demonstra a sequência no cubo 3D.
- RF-04: A trilha **CFOP** tem as lições Cross, F2L, OLL e PLL. OLL e PLL listam os casos com
  nome, notação do algoritmo e animação. Cada algoritmo do conteúdo é dado (arquivo de dados),
  não texto solto no código.
- RF-05: O progresso (lições concluídas por trilha) é salvo em `localStorage`. A tela mostra a
  porcentagem concluída por trilha e um botão "apagar meu progresso".
- RF-06: Se o `localStorage` estiver indisponível ou corrompido, o app continua funcionando,
  avisa que o progresso não será salvo e nunca trava nem executa o conteúdo salvo.
- RF-07: Um aviso curto diz que o progresso fica só no aparelho e que nada é enviado.
- RF-08: Em execução, o app não faz nenhuma requisição a outro domínio (sem CDN, fonte externa
  ou analytics).
- RF-09: O app é usável por teclado, com contraste mínimo AA, foco visível, respeito a
  `prefers-reduced-motion` e layout funcional a partir de 360 px de largura.
- RF-10: O site publica no GitHub Pages com o caminho-base do repositório (`/Desafio-SIC/`).

## Requisitos não funcionais
- Segurança: dado salvo é tratado como não confiável (validar o formato; renderizar com
  `textContent`, nunca `innerHTML`). Dependências com versão fixada e `npm audit` no CI.
- Privacidade e dados: nenhum dado pessoal coletado. Único dado guardado: ids de lições
  concluídas (não é dado pessoal). Sem cookies de rastreio e sem logs de usuário.
- Desempenho e disponibilidade (metas confirmadas pelo PO):
  carregamento inicial sem o 3D abaixo de 3 s em 4G; animação a 30 fps ou mais em celular
  médio. Disponibilidade é a do GitHub Pages.
- Custo: zero.

## Critérios de aceite
- CA-01 (RF-01): testes provam que cada movimento seguido do inverso devolve o cubo
  resolvido, que `X X X X` (4 giros iguais) é identidade e que notação inválida lança erro.
- CA-02 (RF-02): a animação termina com o cubo 3D no mesmo estado do motor, verificado por
  teste que compara os dois após cada algoritmo; controles acessíveis por teclado.
- CA-03 (RF-03): para cada lição de camadas, um estado de partida conhecido mais o algoritmo
  da lição produz o estado esperado (teste de simulação). As 7 lições existem e navegam em ordem.
- CA-04 (RF-04): **todo algoritmo de OLL passa no teste** "orienta todas as peças da última
  camada e preserva as duas primeiras camadas", e **todo PLL** "permuta a última camada sem
  alterar a orientação e preserva as duas primeiras". Nenhum algoritmo entra sem passar.
- CA-05 (RF-05, RF-06): concluir uma lição, recarregar a página e ver a lição concluída; com
  JSON inválido no `localStorage`, o app abre e mostra o aviso.
- CA-06 (RF-08): teste automatizado falha se o build contiver URL `http(s)` externa a carregar.
- CA-07 (RF-09): checklist manual de teclado e leitor de tela nas telas principais, e
  pontuação de acessibilidade do Lighthouse de 90 ou mais.
- CA-08 (RF-10): URL do Pages abre a home e carrega os arquivos sem erro 404.

## Casos de borda
Usuário volta à lição já concluída; aba aberta em dois lugares; navegador em modo privado;
tela de 360 px; usuário com movimento reduzido; WebGL indisponível (mostrar o texto da lição
e a notação, sem o 3D); algoritmo longo com animação rápida demais.

## Arquitetura
Três camadas sem backend: **motor** (TS puro, estado e movimentos, sem DOM), **conteúdo**
(lições e algoritmos em arquivos de dados versionados) e **interface** (telas, cubo 3D com
Three.js, armazenamento local). O fluxo é: lição → lista de movimentos → motor calcula o
estado → renderizador anima. Quem testa a corretude é o motor, não a tela.

## Stack proposta
Vite + TypeScript + Three.js + Vitest + ESLint. Detalhes e alternativas descartadas em
`docs/decisions/0001-stack-web-estatica.md`.

## Modelo de dados
- Estado do cubo: 54 adesivos ou permutação e orientação de 8 cantos e 12 arestas.
- Lição: id, trilha, título, objetivo, movimentos de demonstração.
- Caso OLL/PLL: id, nome, algoritmo, estado de partida.
- Progresso: `{versao, concluidas: [idLicao]}`. Classificação: **não pessoal**.

## Ameaças e mitigações
- Dado adulterado no `localStorage`: validar o formato e usar `textContent`.
- Dependência maliciosa ou vulnerável (cadeia de suprimentos): versões fixadas, lockfile,
  `npm audit` no CI, revisão de cada dependência nova.
- Segredo vazado em repositório público: sem segredos no projeto, hook e `.gitignore` já ativos.
- Algoritmo errado ensinando o movimento incorreto: CA-04 impede a entrada no conteúdo.

## Observabilidade
O usuário não é monitorado. A equipe só vê o CI e o status do GitHub Pages. Erros de
execução aparecem no console e na tela de aviso, sem envio externo.

## Estratégia de testes
Base larga de testes de unidade no motor e no conteúdo (CA-01, CA-03, CA-04), poucos testes
de integração (progresso, CA-05) e verificação manual de acessibilidade e de aparelhos reais.
Sem evals: o produto não tem IA. Casos sintéticos iniciais: estados embaralhados fixos
(sequência conhecida) e o cubo resolvido.

## Deploy e rollback
Ambiente único: GitHub Pages, publicado do `main` por Actions depois do merge. Produção
exige autorização nomeada do release manager (R7). Rollback: reverter o commit no `main` e
republicar; documentar em `docs/ops/rollback.md` antes do primeiro release.

## Riscos
Prazo; peso do Three.js em celular fraco; erros de digitação em ~120 algoritmos de CFOP;
acessibilidade de um cubo 3D; WebGL ausente.

## Áreas de preocupação (todas resolvidas com o PO em 2026-12-04)
1. **Prazo versus escopo.** CFOP completo (F2L 41 casos, OLL 57, PLL 21) mais camadas e 3D não
   cabe em 40 minutos. **Decisão: entrega por incrementos.** A v1 no ar é o incremento 1
   (motor, cubo 3D e trilha de camadas completa). Depois, em PRs seguintes: CFOP Cross/F2L e,
   por fim, OLL e PLL completos. O objetivo final do intent não muda. RF-04 e CA-04 valem para
   os incrementos de CFOP, não para a v1.
2. **Teste de usabilidade.** **Decisão: pós-lançamento.** Critério de sucesso depois da v1 no
   ar, não aceite da v1. Data e responsável seguem em aberto.
3. **Dependências relevantes.** **Decisão: stack do ADR 0001 aprovada** (Vite, TypeScript,
   Three.js, Vitest, ESLint, versões fixadas).
4. **Metas de desempenho.** **Decisão: as propostas valem** (carga inicial sem o 3D abaixo de
   3 s em 4G; 30 fps ou mais em celular médio).
5. **Fonte do conteúdo.** Aberta, não bloqueia: os algoritmos precisam de checagem por alguém
   que resolva o cubo; o CA-04 garante que funcionam, não que sejam os melhores para ensinar.

## Open questions
- Papéis: tech lead, code owner e release manager.
- Data e responsável do teste de usabilidade.
- ~~Quem revisa a qualidade didática das lições de camadas?~~ Resolvido em 2026-12-04: a própria equipe revisa.
