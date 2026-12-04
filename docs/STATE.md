# Estado do projeto

Atualizado em: 2026-12-04 por: agente (Claude Code)

## Fase atual
Fase 0 concluída (Gate 0 aceito em 2026-12-04). Próxima: Fase 1 — Fundação do repositório (aguarda OK da lista do dry-run).

## Gates aceitos
| Gate | Artefato | Data | Quem aceitou | SHA |
|---|---|---|---|---|
| 0 | intent/0001-cubo-magico-tutorial/intent.md | 2026-12-04 | Usuário da sessão (PO ainda não nomeado; reaceitar se o PO for outra pessoa) | 1757869 |

## Papéis
Briefing: **ninguém acumula função**. Nomes ainda não informados.
- PO: a definir
- Tech lead: a definir
- Code owner: a definir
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

## Perguntas pendentes
- Nomes dos quatro papéis (bloqueia o Gate 0, pois define quem aceita).
- Ritmo: modo exercício ajustado a 40 minutos? (bloqueia a Fase 1)
- Profundidade do CFOP na primeira versão. (bloqueia a Fase 2)
- Nome e dono do repositório no GitHub.
- Data e responsável do teste de usabilidade.
- Aviso de privacidade no app.

## Ações pendentes do humano
- Criar o repositório remoto público no GitHub pessoal. Status: pendente.
- Proteção de branch (PR obrigatório, aprovação do code owner, checks obrigatórios). Status: pendente.
- Ativar o GitHub Pages. Status: pendente (depois do primeiro build).

## Bloqueios
- Nenhum. Pendência: nomes dos papéis; o Gate 0 foi aceito pelo usuário da sessão.

## Próximos passos
1. PO aceita, ajusta ou rejeita o `intent.md`.
2. Fase 1: `bootstrap.sh --plataforma github`, com a lista mostrada antes (dry-run).
3. Fase 2: `spec.md` em plan mode.
