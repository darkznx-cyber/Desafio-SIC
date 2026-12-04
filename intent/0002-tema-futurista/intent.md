# Intent: Tema escuro e claro, futurista e discreto
Author: Enzo Santos (briefing de 2026-12-04). Status: draft.

## Problem
A interface atual tem um único visual, claro e genérico (branco, cinza e azul padrão). Ela não
tem identidade própria, não oferece modo escuro (cansativo à noite e em ambientes escuros) e não
comunica o tema do produto: cubo mágico.

## Proposed outcome
A interface ganha **dois temas, escuro e claro**, com uma identidade **futurista e discreta**
ligada ao tema cubo mágico, **sem usar as cores do cubo** (vermelho, laranja, amarelo, verde,
azul e branco) na paleta da interface.

- **Paleta:** grafite e prata, com um único acento violeta-índigo. O tema claro usa tons de
  névoa/prata, não branco puro (branco é cor do cubo).
- **Tema inicial:** **escuro**. Um botão alterna entre escuro e claro.
- **O cubo 3D das lições mantém as cores reais** dos adesivos: as lições dependem delas. Só a
  interface, o palco e o fundo mudam.
- **Animação futurista e discreta**, em quatro frentes, todas desligadas com
  `prefers-reduced-motion`:
  1. transição suave ao trocar de tema;
  2. fundo ambiente sutil (grade fina ou wireframe de cubo girando devagar), sem atrapalhar a leitura;
  3. micro-interações (brilho fino em bordas de cartões e botões ao passar o mouse ou focar;
     entrada suave das lições);
  4. efeito discreto na cena 3D do cubo (brilho ou poucas partículas ao redor), que **nunca**
     altera a cor dos adesivos.

## Success metric
Verificável no fim da mudança, sem depender de terceiros:
1. **Contraste:** texto e controles com contraste mínimo WCAG AA (4,5:1 para texto) em **ambos**
   os temas, em todas as telas, conferido por teste automatizado dos tokens de cor.
2. **Paleta sem cores do cubo:** teste automatizado garante que nenhum token de cor da interface
   cai nas famílias de matiz vermelho, laranja, amarelo, verde e azul, nem em branco puro.
3. **Desempenho:** a troca de tema leva no máximo 400 ms e as animações mantêm o app fluido em
   celular de entrada (sem queda visível de quadros ao animar o cubo).
4. **Percepção:** na rodada de teste de usabilidade já prevista na intent 0001 (3 a 5 pessoas),
   perguntar se acharam a interface agradável e legível; a maioria responde sim nos dois temas.

## Out of scope
- Recolorir o cubo 3D das lições ou trocar o esquema de cores dos adesivos.
- Mais temas além de escuro e claro, ou seletor de cores pelo usuário.
- Mudança de conteúdo, lições, trilhas ou do motor do cubo.
- Fontes ou recursos externos (continua valendo só fonte do sistema, RF-08).
- Efeitos pesados na cena 3D (shaders, pós-processamento, muitas partículas).
- Analytics ou qualquer telemetria sobre o tema escolhido.

## Affected users and systems
- **Usuários:** todos, de crianças a adultos, em celular e computador. Quem tem sensibilidade a
  movimento ou prefere menos animação precisa de uma experiência estática completa.
- **Sistemas:** `src/styles.css`, cabeçalho em `src/ui/app.ts`, cena em `src/ui/cube3d.ts` e uma
  leitura/gravação de preferência em `localStorage`. Nenhuma API externa e nenhum backend.

## Constraints
- **Dados pessoais:** nenhum. A preferência de tema é uma chave local (`escuro` ou `claro`) em
  `localStorage`, sem dado pessoal, coerente com a regra de só localStorage. O aviso de
  privacidade existente deve continuar verdadeiro; ver *Open questions*.
- **Segurança:** site estático, sem segredos (R5). Render só com `textContent`/`el()`, nunca
  `innerHTML`.
- **Acessibilidade:** manter o piso da 0001: foco visível, alvos de toque de 44 px, contraste AA,
  `prefers-reduced-motion` respeitado. O botão de tema deve ser operável por teclado e ter nome
  acessível.
- **Custo e prazo:** custo zero. Sem dependência nova de runtime. **Preocupação sinalizada:** o
  item 4 (efeito na cena 3D) foi escolhido pelo PO apesar da recomendação em contrário; é o
  maior risco de desempenho no celular e de legibilidade das cores do cubo. Proposta: orçamento
  baixo (poucas dezenas de pontos ou um brilho de borda), desligado em `prefers-reduced-motion`
  e fácil de remover; se falhar na medição de desempenho (métrica 3), sai desta intent.
- **Organização:** projeto fora da Positivo; padrões da Positivo não se aplicam.
- **Dependência de entrega:** esta intent nasce de `feat/0001-cubo-magico-tutorial` porque a
  0001 ainda não foi mesclada. O PR da 0002 fica empilhado sobre o da 0001.

## Open questions
1. **Cores de estado** (concluído, aviso, erro): hoje usam verde e amarelo, que são cores do
   cubo. Proposta: sinalizar por ícone, texto e borda em tons de violeta/ardósia, sem verde,
   amarelo nem vermelho. Confirma ou prefere outra solução?
2. **Aviso de privacidade:** precisa citar que a preferência de tema também fica só no aparelho
   (uma frase)? Proposta: sim.
3. **Fundo ambiente:** grade fina ou wireframe de cubo girando? Proposta: grade fina com um
   wireframe de cubo bem translúcido; decidir na spec.
4. **Lighthouse de acessibilidade** (pendente desde a 0001): entra como verificação desta
   mudança? Proposta: sim, nos dois temas.
