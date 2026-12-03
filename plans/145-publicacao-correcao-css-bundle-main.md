# Plano 145 — Publicação da correcção de CSS e bundle em main

> **Estado:** EM EXECUÇÃO — publicação aprovada
> **Data:** 2026-12-03
> **Branch candidata:** `codex/fix-avisos-css-bundle` (`4acc3f3` antes deste plano)
> **Destino:** `main` → `origin/main` → GitHub Actions → GitHub Pages em `https://www.oa-workshop.com/`
> **Aprovação:** `APROVADO: plans/145-publicacao-correcao-css-bundle-main.md`, recebida em 2026-12-03

## Objectivo e autorização

Integrar e publicar a correcção concluída no Plano 144. O utilizador declarou «Aprovado para a publicação» após receber o resultado e o commit candidato. Confirmou depois a aprovação identificada deste plano, exigida por `AGENTS.md` §2, porque o Plano 144 excluía merge, push e publicação.

## Estado de partida

- `main` e `origin/main`: `af60993171ce627621ce19e85f089ae9eb5187eb`, confirmado por `git ls-remote` em 2026-12-03.
- Candidata: `4acc3f363a48d634a3a38981a15f776bb2e3f3ec`, um commit à frente, sem divergência; seis ficheiros no diff e nenhum outro trabalho local no worktree da candidata.
- O workspace original mantém alteração não cometida em `plans/135-slideshow-autoplay-sem-playback.md`, SHA-256 `43867538F6A3442A9D168400DB2C77A62775BCF1089551261F8E82189EEB4254`. A integração ocorrerá noutro worktree.
- O workflow `.github/workflows/deploy.yml` publica `dist/` após push para `main`. O domínio público anterior foi confirmado no Plano 143.

## Execução proposta

1. Receber aprovação identificada deste plano. Registar a aprovação, actualizar `plans/README.md` e `PROJECT_MAP.md`, e fazer commit documental atómico na candidata, sem incluir trabalho alheio.
2. Confirmar de novo o SHA remoto, ancestralidade, diff exacto, ausência de ficheiros privados ou segredos no conjunto, estado dos worktrees e integridade do Plano 135. Se `origin/main` avançou ou o conjunto mudou, reavaliar antes de integrar.
3. Reexecutar `npm run lint`, `npm run build`, `npm test` e `git diff --check` na candidata. Confirmar 64 rotas, ausência dos dois avisos visados e registar os avisos restantes.
4. Num worktree separado de `main`, integrar a candidata por fast-forward apenas. Confirmar o commit final e preservar a branch candidata e os outros worktrees.
5. Fazer push normal de `main` para `origin/main`, sem force push. Confirmar o SHA remoto após o envio.
6. Acompanhar o workflow GitHub Pages até ao resultado final. Verificar HTTP e conteúdo em `/pt/` e `/en/` no domínio principal, presença dos novos ficheiros JS/CSS e funcionamento da navegação e do modal, incluindo uma largura móvel. Registar o resultado real no plano e, se houver registo final apenas documental, confirmar também a publicação desse commit.

## Limites e salvaguardas

- Sem alterações novas de interface, conteúdo, dependências, workflow, DNS ou hosting.
- Sem rebase, force push, eliminação de branch, descarte do Plano 135 ou publicação por outro canal.
- Se houver divergência remota, falha de testes, workflow ou discrepância entre o build publicado e a candidata, parar a etapa seguinte, diagnosticar e comunicar; não declarar publicação sem verificação.

## Critérios de aceitação

- `main` e `origin/main` contêm a candidata aprovada; o site público serve o build correspondente.
- O build publicado não contém `var(--tracking-*)` inválido e nenhum bloco JS excede 500 kB; as 64 rotas e o modal continuam funcionais.
- O trabalho local do Plano 135 permanece intacto; avisos não incluídos e riscos restantes são comunicados.

## Verificações e resultado

- Preparação: `origin/main` remoto em `af60993`; `codex/fix-avisos-css-bundle` em `4acc3f3`; fast-forward possível. Aprovação identificada recebida.
- Pré-verificação em 2026-12-03: `npm run lint`, `npm run build` e `npm test` passaram (49/49 testes; 64 rotas). CSS 108,07 kB; blocos JS de 341,70, 191,82 e 5,80 kB, sem os dois avisos visados. Permanecem o aviso Browserslist e as mensagens de porta WebSocket 24678 ocupada nos testes, sem falhas. `git diff --check` passou.
