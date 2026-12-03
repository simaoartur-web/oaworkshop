# Plano 143 — Integração e publicação de DM-01.1 em main

> **Estado:** CANÓNICO — integrado e publicado
> **Data:** 2026-12-03
> **Branch candidata:** `codex/dm-01-1-our-team-refinement` (`6c55fc9` antes do registo deste plano)
> **Destino:** `main` → `origin/main` → GitHub Actions → GitHub Pages em `https://www.oa-workshop.com/`
> **Aprovação:** concedida pelo utilizador em 2026-12-03, por resposta «Aprovado» ao pedido que identificava exclusivamente `plans/143-publicacao-dm-01-1-main.md`

## Objectivo

Integrar a branch candidata em `main`, enviar `main` para o GitHub e confirmar que a versão publicada no domínio principal apresenta o refinamento editorial da equipa.

## Contexto e âmbito acumulado

- O utilizador pediu, em 2026-12-03, integração em `main`, push para GitHub e entrada em produção no mesmo dia. Esta instrução declara a branch candidata canónica e autoriza o push. Os Planos 140 e 142 excluíam a publicação; o presente plano foi submetido para aprovação separada e aprovado na resposta imediatamente seguinte.
- `main` local está em `13c5b8d`, `origin/main` em `e468fe7` e a candidata em `6c55fc9`. A candidata está dois commits à frente de `main` local, sem divergência. O destino remoto está **17 commits atrás da candidata**; o push publicará também os 15 commits já integrados em `main` local pelo Plano 140.
- O conjunto remoto → candidata altera 50 ficheiros: revisão da landing page dos Planos 135–139, retratos, portefólio, equipa, textos, SEO, testes e os refinamentos dos Planos 141–142. A integração proposta aceita expressamente este conjunto, não apenas o último commit CSS.
- O workflow `.github/workflows/deploy.yml` corre em push para `main`, instala com `npm ci`, compila e publica `dist/` no GitHub Pages. `CNAME` e `public/CNAME` apontam para `www.oa-workshop.com`.
- Existe uma alteração local não cometida em `plans/135-slideshow-autoplay-sem-playback.md`, com SHA-256 `43867538F6A3442A9D168400DB2C77A62775BCF1089551261F8E82189EEB4254`; preservá-la fora da integração.

## Execução proposta

1. Confirmar novamente o SHA de `origin/main`, o grafo de commits, o diff completo e o estado do Git; parar se a remota avançou ou se aparecer trabalho local inesperado.
2. Executar `npm run lint`, `npm run build`, `npm test` e `git diff --check` na candidata; registar avisos e falhas. Confirmar que `.env` e dados privados não entram no conjunto versionado.
3. Registar a aprovação, as verificações e o âmbito acumulado neste plano; actualizar os índices e fazer commit documental atómico na candidata, sem incluir o Plano 135 modificado localmente.
4. Num worktree separado de `main`, integrar a candidata apenas por fast-forward; confirmar o SHA e a integridade da alteração local no workspace original. Manter a branch candidata.
5. Fazer push normal de `main` para `origin/main`, sem force push. Confirmar o SHA remoto.
6. Acompanhar o workflow de publicação até concluir, investigar eventuais falhas e verificar o domínio principal em PT e EN, a secção Our Team, os retratos, a grelha e a abertura de perfis. Registar o resultado e os riscos restantes.

## Limites e salvaguardas

- Sem alterações adicionais de interface, conteúdo, dependências, workflow, DNS ou configuração de hosting.
- Sem rebase, force push, eliminação de branch, descarte do Plano 135 local ou publicação por outro canal.
- Se a remota divergir, o workflow falhar ou a versão publicada não corresponder ao commit, parar a acção potencialmente destrutiva, diagnosticar e apresentar o resultado real; não declarar o site publicado sem verificação.

## Critérios de aceitação

- Lint, build e testes passam; o diff é o conjunto descrito acima e não contém segredos.
- `main`, `origin/main` e a candidata apontam para o commit integrado, preservando o trabalho local do Plano 135.
- GitHub Actions conclui a publicação e `https://www.oa-workshop.com/` mostra a nova equipa em PT e EN, sem regressões evidentes nas larguras de 375, 768 e 1440 px.

## Verificações e resultado

- Preparação: `main` local `13c5b8d`; `origin/main` remoto `e468fe7`; candidata `6c55fc9`. Fast-forward possível. Diff acumulado: 17 commits e 50 ficheiros.
- Preparação em 2026-12-03: `npm run lint`, `npm run build` e `npm test` passaram (49/49 testes; 64 rotas pré-renderizadas). `git diff --check` passou. A busca por ficheiros `.env`, credenciais e segredos versionados nos nomes de ficheiros não devolveu resultados. Mantêm-se os avisos conhecidos de Browserslist, token CSS gerado, bloco JavaScript de 538,70 kB e porta WebSocket 24678 ocupada durante os testes, sem falhas.
- Verificação visual da candidata do Plano 142: PT/EN de 320 a 1920 px, com capturas de 375, 768 e 1440 px, retratos carregados, teclado e consola sem erros; a publicação será verificada novamente no domínio final.
- Aprovação: recebida em resposta directa ao pedido que identificava este plano, sem outras opções em discussão.
- 2026-12-03: criado worktree separado de `main`; fast-forward de `13c5b8d` para `407e20a`, sem conflitos. Push normal para `origin/main` concluído; SHA remoto confirmado em `407e20a`. A branch candidata permaneceu disponível e a alteração local do Plano 135 conservou o SHA-256 indicado acima.
- Publicação inicial: [workflow GitHub Pages n.º 46998987996](https://github.com/simaoartur-web/oaworkshop/actions/runs/46998987996) concluído com sucesso para `407e20a`. O workflow assinalou apenas a depreciação de Node.js 20 nas versões actuais das GitHub Actions; não houve falha de build ou deploy.
- Verificação pública: `https://www.oa-workshop.com/pt/` e `/en/` responderam HTTP 200 e serviram o mesmo CSS de produção (`index-BGElLyVh.css`) gerado pelo build candidato. No navegador, PT e EN apresentaram a direcção conjunta, os seis colaboradores e os três retratos carregados; botão de expansão e perfil de Imran abriram e fecharam. A 375, 768 e 1440 px, as grelhas tiveram respectivamente uma, duas e quatro colunas, com Neide e Imran centrados na segunda fila do desktop; sem deslocação horizontal ou avisos/erros na consola verificada.
- Este registo final é um commit apenas documental, a integrar e publicar de seguida. O conteúdo CSS e os recursos do site não se alteram nesse commit; confirmar o segundo workflow e o SHA remoto antes de encerrar.
