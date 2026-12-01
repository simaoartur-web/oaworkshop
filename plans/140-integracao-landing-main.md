# Plano 140 — Integração da landing page em main

> **Estado:** CANÓNICO — integrado em `main` local
> **Data:** 2026-12-01
> **Branch candidata:** `codex/feat-retrato-imran`
> **Aprovação:** concedida pelo utilizador em 2026-12-01 (`APROVADO: plans/140-integracao-landing-main.md`)

## Objectivo

Integrar em `main` local o estado completo da branch `codex/feat-retrato-imran`, após aceitação expressa do utilizador como versão canónica.

## Contexto e estado actual

- O utilizador pediu o merge desta branch em `main` em 2026-12-01. Esse pedido identifica a candidata, mas o Plano 139 excluía expressamente a integração; as regras de `AGENTS.md` exigem plano actualizado e nova aprovação para a expansão do âmbito.
- `main` local e `origin/main` estão em `e468fe7`. A candidata está em `58ac635`, 13 commits à frente, sem divergência; um fast-forward é possível.
- A integração inclui 47 ficheiros alterados desde `main`: a revisão da landing page, slideshow, portfolio, equipa, textos, SEO, testes, documentos e os retratos dos Planos 135–139. Os Planos 135, 136 e 137 ainda constam, respectivamente, como `EM EXECUÇÃO`, `EM VALIDAÇÃO` e `EM VALIDAÇÃO`; os Planos 138 e 139 estão `CONCLUÍDO`. A aprovação deste plano aceita o conjunto dos 13 commits como candidato canónico.
- Existe uma alteração local não cometida em `plans/135-slideshow-autoplay-sem-playback.md`, alheia à integração; deve permanecer intacta e fora de qualquer commit.
- A publicação em GitHub Pages é disparada por push para `main`. Este plano cobre apenas o merge local, sem push ou publicação.

## Âmbito incluído

1. Confirmar novamente `main`, `origin/main`, a candidata, o diff e o estado do Git imediatamente antes da integração.
2. Executar `npm run lint`, `npm run build` e `npm test` na candidata; confirmar os avisos e resultados.
3. Depois de aprovação, registar este plano e os índices na branch candidata, sem incluir a alteração local do Plano 135.
4. Integrar a candidata em `main` local exclusivamente por fast-forward, usando um worktree separado para preservar a alteração local não cometida.
5. Confirmar que `main` aponta para o commit integrado, que a branch candidata permanece disponível e que a alteração local do Plano 135 não foi perdida.

## Fora do âmbito

- Push para `origin/main`, publicação no GitHub Pages ou alteração do site público.
- Rebase, force push, eliminação de branches, descarte ou incorporação da alteração local do Plano 135.
- Alterações funcionais, novas dependências ou resolução de problemas fora dos 13 commits candidatos.

## Ficheiros previstos

- Este plano, `plans/README.md` e `PROJECT_MAP.md` — identificação e estado da integração.
- Nenhum ficheiro de aplicação novo; `main` receberá os 13 commits existentes e o commit de documentação deste plano.

## Etapas

1. Obter aprovação expressa de `plans/140-integracao-landing-main.md` para aceitar todos os commits candidatos.
2. Repetir verificações e finalizar o registo no plano, preservando a alteração local do Plano 135.
3. Criar um worktree temporário de `main`, executar `git merge --ff-only codex/feat-retrato-imran` e remover apenas esse worktree após confirmar o resultado.
4. Verificar `main`, `origin/main`, a branch candidata e o estado do workspace original.

## Riscos e salvaguardas

- **Âmbito acumulado:** o merge de Imran também integra a revisão dos Planos 135–138. A aprovação deste plano explicita a aceitação do conjunto; verificar novamente o diff antes do merge.
- **Trabalho local não cometido:** não mudar de branch nem usar `stash` no workspace original; integrar num worktree separado.
- **Publicação:** nenhum push. A `main` local ficará à frente da remota até uma instrução posterior de publicação.
- **Divergência:** se `main` ou `origin/main` avançarem, suspender o fast-forward e reavaliar antes de qualquer integração.

## Critérios de aceitação

- Lint, build e testes passam na candidata, com avisos documentados.
- `main` local alcança o commit final da candidata por fast-forward, sem conflitos e sem alterar o histórico existente.
- A branch candidata continua disponível; `origin/main` não é modificado.
- A alteração local do Plano 135 permanece intacta no workspace original e não entra no commit de integração.

## Verificações

- `git status --short --branch`, `git rev-list --left-right --count main...codex/feat-retrato-imran`, `git ls-remote origin refs/heads/main`, `git diff --check`, `npm run lint`, `npm run build`, `npm test`.
- Após integração: `git rev-parse main`, `git rev-parse codex/feat-retrato-imran`, `git status --short --branch` e revisão do worktree.

## Registo de decisões e desvios

- 2026-12-01: proposta redigida após pedido de merge. O âmbito acumulado e a publicação potencial foram identificados antes de alterar `main`.
- 2026-12-01: aprovação expressa recebida para integrar a branch candidata completa como versão canónica, apenas em `main` local. Antes da integração, `main` e `origin/main` continuam em `e468fe7`; a candidata está 13 commits à frente. A alteração local do Plano 135 tem SHA-256 `43867538F6A3442A9D168400DB2C77A62775BCF1089551261F8E82189EEB4254` e permanece fora do commit.
- 2026-12-01: criado um worktree separado de `main` e executado `git merge --ff-only codex/feat-retrato-imran`, sem conflitos. `main` alcançou `d7c4491` com o commit de aprovação do plano. O registo final deste resultado é feito na branch candidata e integrado por outro fast-forward, sem trabalhar directamente em `main`.

## Resultado

- Preparação em 2026-12-01: `main` e `origin/main` confirmadas em `e468fe7`; a candidata `58ac635` está 13 commits à frente, sem divergência. O diff acumulado abrange 47 ficheiros e `git diff --check` passou.
- `npm run lint` e `npm run build` passaram na candidata; o build pré-renderizou 64 rotas. Mantiveram-se avisos sobre Browserslist desactualizado, token CSS `--tracking-*` e bloco JavaScript de 538,61 KB acima de 500 KB.
- `npm test`: 49/49 passaram; foram impressos avisos de porta WebSocket `24678` ocupada, sem falhas.
- O primeiro fast-forward passou: `main` e a branch candidata apontaram para `d7c4491`; o worktree de `main` estava limpo e 14 commits à frente de `origin/main`. O registo documental final segue no commit seguinte e será igualmente integrado por fast-forward.
- A alteração local do Plano 135 permanece no workspace original e conserva o mesmo SHA-256. Nenhum push foi efectuado.
