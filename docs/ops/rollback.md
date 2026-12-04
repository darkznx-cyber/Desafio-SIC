# Rollback do site

O site é estático e publicado no GitHub Pages pelo workflow `Pages` (`.github/workflows/pages.yml`)
a cada push em `main`. Voltar atrás é publicar de novo uma versão boa.

> **Status: ainda NÃO ensaiado.** Não existe ambiente de staging. Ensaie este passo a passo logo
> depois da primeira publicação (por exemplo, revertendo um commit trivial) e anote aqui a data.

## Caminho rápido: republicar a versão anterior (cerca de 2 minutos)
1. No GitHub: **Actions → Pages**, abra a última execução que estava boa.
2. Clique em **Re-run all jobs**. O Pages volta a publicar aquele pacote.
3. Confira a URL do site (ver "Como confirmar").

## Caminho definitivo: reverter o PR em `main`
1. Abra o PR que causou o problema e clique em **Revert** (o GitHub cria um PR de reversão).
2. Revisão e merge pelo code owner, como qualquer PR. O workflow publica a versão revertida.

## Como confirmar que voltou
- `https://darkznx-cyber.github.io/Desafio-SIC/` abre a página inicial sem erro.
- Abra a lição 1: o cubo 3D aparece e o botão "Tocar" anima.
- Em **Actions**, a execução do workflow `Pages` está verde.

## Quem pode
Quem tem permissão de escrita no repositório pode re-executar o workflow. Reverter o PR exige o
mesmo fluxo de qualquer PR (code owner). O progresso dos usuários fica no navegador deles e **não
é afetado** por rollback; mudar o formato salvo exige migrar a versão (`versao` em `progress.ts`).
