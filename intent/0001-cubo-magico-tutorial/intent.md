# Intent: Tutorial interativo para resolver o cubo mágico 3x3
Author: Equipe do exercício (briefing de 2026-12-04). Status: draft.

## Problem
Quem quer aprender a resolver o cubo mágico hoje depende de vídeos longos e de diagramas
estáticos, que dificultam entender **como cada movimento afeta o cubo**. Iniciantes (de
crianças a adultos) desistem no meio; quem já resolve não tem um caminho guiado para evoluir
do método de camadas para o CFOP.

## Proposed outcome
Um web app em português do Brasil com um **cubo 3D animado** que demonstra cada movimento
dentro de lições passo a passo, em duas trilhas:
- **Iniciante:** método de camadas, do zero até o cubo resolvido.
- **Avançado:** CFOP (Cross, F2L, OLL, PLL).

O progresso do usuário é salvo **só no navegador dele**, sem conta, sem login e sem coleta de
dados pessoais.

## Success metric
Dois critérios, em conjunto:
1. **Teste de usabilidade** com 3 a 5 pessoas de idades diferentes e sem experiência: a
   maioria conclui a trilha de camadas e resolve um cubo físico seguindo o app, sem ajuda.
   Prazo do teste: depois da primeira versão no ar (data a combinar, ver *Open questions*).
2. **Progresso no próprio app:** o usuário vê, no aparelho dele, a porcentagem de lições
   concluídas. É funcionalidade de produto; não chega até a equipe.

**Prazo da primeira versão no ar: até 40 minutos** (definido pelo briefing; ver *Constraints*).

## Out of scope
- Solver automático (informar o estado do cubo e receber a solução).
- Cronômetro, ranking e competição.
- Cubos que não sejam 3x3.
- Simulador livre (embaralhar e girar sozinho), salvo se o PO reabrir como outra intent.
- Conta de usuário, login, sincronização entre aparelhos, backend e banco de dados.
- Analytics e qualquer telemetria de uso.
- App nativo (Android/iOS).

## Affected users and systems
- **Usuários:** qualquer pessoa, de todas as idades, incluindo crianças. Exige linguagem
  simples, boa legibilidade e uso em celular e computador.
- **Sistemas:** navegador do usuário (3D e armazenamento local), repositório no GitHub pessoal
  (público), GitHub Pages para publicação e GitHub Actions para CI. Nenhuma API externa.

## Constraints
- **Dados pessoais:** nenhum coletado nem enviado. O progresso fica no aparelho (localStorage).
  Premissa registrada a partir da escolha "só no navegador"; qualquer mudança para conta ou
  nuvem reabre a avaliação de privacidade (R12, crianças/LGPD) antes da spec.
- **Segurança:** site estático, sem segredos. Repositório público: nunca commitar segredos (R5).
- **Custo:** zero. GitHub Pages e Actions gratuitos, sem serviço pago.
- **Infraestrutura:** GitHub Pages (repositório público). Criar o repositório remoto e ativar o
  Pages são ações do humano.
- **Acessibilidade e idade:** interface em pt-BR, textos curtos, contraste e uso por toque.
- **Organização:** projeto fora da Positivo. Os padrões e aprovações prévias da Positivo **não
  se aplicam**. Não há padrão de stack nem de nomenclatura obrigatório.
- **Prazo:** 40 minutos para a primeira versão no ar. **Preocupação sinalizada:** não cabe a
  entrega completa das duas trilhas, o cubo 3D animado, as lições e o teste de usabilidade
  nesse prazo. Proposta: a primeira versão entrega a trilha de camadas completa e o CFOP em
  versão inicial; o restante vira incrementos seguintes. Aguarda decisão do PO.

## Open questions
1. **Papéis:** quem são o PO, o tech lead, o code owner e o release manager? O briefing diz que
   **ninguém acumula função**; faltam os nomes ou usuários do GitHub.
2. **Ritmo:** adotamos o roteiro do *modo exercício* (fases encurtadas, no máximo 1 ADR, um PR
   no fim), ajustado de 60 para 40 minutos? Premissa atual: sim, mas como projeto real (sem
   operação simulada).
3. **Profundidade do CFOP** na primeira versão: só Cross e F2L, ou também OLL/PLL (que têm
   dezenas de algoritmos)?
4. **Nome e dono do repositório** no GitHub pessoal.
5. **Data do teste de usabilidade** e quem recruta as 3 a 5 pessoas.
6. **Aviso de privacidade:** vale um texto curto dizendo que o progresso fica só no aparelho?
