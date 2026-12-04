# ADR 0001: Stack — site estático com Vite, TypeScript e Three.js

- Status: aceita (decisão do PO em 2026-12-04; ratificada no Gate 2)
- Data: 2026-12-04
- Decidido por: PO (Enzo Santos, provisório); aprovou a stack em 2026-12-04

## Contexto
O app é um tutorial do cubo 3x3 com cubo 3D animado, para qualquer idade, sem backend e sem
dados pessoais, publicado no GitHub Pages (repositório público) a custo zero. O prazo é
muito curto, e o conteúdo (algoritmos de camadas e CFOP) precisa ser **verificável por teste**.

## Decisão
- **Vite + TypeScript** para build e tipagem; saída estática em `dist/`.
- **Three.js** para o cubo 3D (WebGL), com 27 cubies e animação de giro por camada.
- **Motor de cubo próprio em TypeScript puro**, sem dependência de UI, para aplicar
  movimentos em notação padrão e checar estados. É a base dos testes dos algoritmos.
- **Vitest** (testes) e **ESLint** (lint).
- Interface em HTML/CSS/TypeScript sem framework de UI.
- Dependências com versão fixada e `package-lock.json` versionado; `npm audit` no CI.

## Alternativas consideradas
- **CSS 3D transforms, sem biblioteca:** zero dependência de 3D e bundle mínimo, mas animar
  giro de camada com 27 cubies fica frágil e difícil de manter. Descartada por risco de
  retrabalho, não por impossibilidade.
- **React + react-three-fiber:** produtivo para equipes que já usam React, mas adiciona
  três dependências grandes sem necessidade para um app com poucas telas.
- **JavaScript puro sem build:** nenhum passo de build, mas sem tipagem, e o Three.js
  teria de vir de CDN (rede externa em runtime, contra RF-08) ou ser copiado à mão.

## Consequências
- Fácil: motor testado por unidade, deploy estático, nenhum dado sai do navegador.
- Complica: exige Node.js e `npm` no CI e na máquina de quem desenvolve; bundle do Three.js
  é grande para celulares fracos (mitigar com carregamento tardio do 3D).
- Revisitar se o 3D ficar pesado em aparelhos antigos (RNF de desempenho).
