# Plano 144 — Correcção dos avisos de CSS e do bundle JavaScript

> **Estado:** CANÓNICO — integrado e publicado pelo Plano 145
> **Data:** 2026-12-03
> **Branch prevista:** `codex/fix-avisos-css-bundle`, a partir de `main` actualizado
> **Aprovação:** concedida em 2026-12-03; a referência do utilizador terminou em `.m`, interpretada como lapso tipográfico para o único Plano 144 existente

## Objectivo

Eliminar os dois avisos distintos do build de produção: a regra CSS inválida `padding-left: var(--tracking-*)` e o bloco JavaScript que excede o limite de 500 kB. Manter intactos o aspecto, as interacções, o pré-render de 64 rotas e os metadados do site.

## Diagnóstico e base

- Build publicado em `af60993`: um ficheiro JavaScript de 538,70 kB (165,79 kB gzip) e aviso CSS gerado com `.pl-\\[var\\(--tracking-\\*\\)\\] { padding-left: var(--tracking-*); }`. O limite Vite 7 é 500 kB de tamanho não comprimido por bloco.
- O código de `HeroSection.tsx` usa apenas três variáveis válidas: `--tracking-hero-greeting`, `--tracking-hero-discipline` e `--tracking-hero-prompt`. A forma literal `pl-[var(--tracking-*)]` aparece em `plans/126-reforma-abertura-website.md`, como abreviatura documental. O Tailwind 4 analisa ficheiros do projecto como texto; esta é a origem provável da regra fantasma, a confirmar no build.
- `src/App.tsx` importa estaticamente todas as páginas e o modal do portefólio. `vite.config.ts` não define separação de blocos. `src/entry-server.tsx` usa `renderToString`, que em React renderiza o fallback de componentes `lazy` suspensos; dividir rotas indiscriminadamente degradaria o HTML pré-renderizado e o SEO.
- A alteração local não cometida em `plans/135-slideshow-autoplay-sem-playback.md` é alheia a este plano e deve ser preservada. O aviso da base Browserslist é independente e permanece fora deste âmbito.

## Implementação proposta

1. Criar a branch prevista num worktree próprio a partir de `main`, depois de confirmar `git status --short --branch`, SHA de `origin/main` e diff. Registar a base do build: tamanhos bruto e gzip dos blocos JS/CSS, número de rotas e os dois avisos.
2. Em `src/index.css`, excluir `plans/` da detecção automática de classes com `@source not "../plans"`, após o import Tailwind. Conservar as três classes reais do hero. Confirmar que o build deixa de emitir `var(--tracking-*)` e que as regras das três variáveis reais continuam no CSS.
3. Produzir um sourcemap de diagnóstico temporário, fora dos ficheiros versionados, para identificar os módulos dominantes do bloco JS. Começar pela separação de código que só é usado numa interacção, como o modal do portefólio, se o pré-render e a experiência de abertura se mantiverem completos. Caso o bloco principal continue acima de 500 kB, usar `build.rollupOptions.output.manualChunks` do Vite 7 para separar apenas dependências estáveis e pesadas identificadas pelo diagnóstico; evitar um bloco `vendor` único e não aumentar o limite nem suprimir avisos. Medir a soma dos recursos iniciais e a carga diferida, para distinguir uma melhoria real de uma mera repartição do mesmo peso.
4. Não converter páginas pré-renderizadas para `React.lazy` sem uma solução SSR que mantenha o HTML completo. Se a solução simples não alcançar o limite sem regressão de desempenho, SEO ou interacção, registar o resultado e rever este plano antes de ampliar a arquitectura.
5. Comparar CSS e HTML produzidos com a base: hero, tipografia e espaçamento, 64 rotas, metadados, canonicals, sitemap, navegação PT/EN e abertura/fecho do modal. Verificar no navegador a 375, 768 e 1440 px, incluindo teclado e consola.
6. Executar `npm run lint`, `npm run build`, `npm test` e `git diff --check`; confirmar ausência dos dois avisos visados, todos os blocos JS abaixo de 500 kB, ausência da regra CSS inválida, e documentar tamanhos bruto/gzip e eventuais avisos restantes. Fazer commit atómico na branch, sem merge, push ou publicação neste plano.

## Ficheiros previstos

- `src/index.css` — exclusão dos exemplos documentais da detecção Tailwind.
- `src/App.tsx` e/ou consumidor do modal — importação diferida apenas se o diagnóstico comprovar ganho sem alterar o pré-render.
- `vite.config.ts` — separação explícita de um conjunto mínimo de dependências, se necessária após a etapa anterior.
- `plans/144-correcao-avisos-css-bundle.md`, `plans/README.md` e `PROJECT_MAP.md` — plano, responsabilidades e verificações.
- Testes existentes de SEO/rotas — só se uma asserção adicional for necessária para proteger o HTML pré-renderizado; sem novas dependências previstas.

## Critérios de aceitação e riscos

- Os dois avisos visados desaparecem sem alterar o limite de 500 kB nem esconder mensagens. Todos os blocos JS ficam abaixo desse limite; o carregamento inicial não sofre regressão material de bytes transferidos, número de pedidos ou interacção.
- As três regras reais de espaçamento tipográfico do hero permanecem, a regra com `*` desaparece, e não se observam diferenças visuais indevidas a 375, 768 ou 1440 px.
- As 64 rotas conservam conteúdo HTML útil e metadados correctos antes de hidratação; o modal abre sem ecrã vazio prolongado, navegação e foco funcionam, e os testes passam.
- O aviso Browserslist, a depreciação de Node.js 20 no GitHub Actions e outros avisos não incluídos são relatados sem supressão. O trabalho local do Plano 135 permanece intacto.
- Risco principal: blocos manuais podem alterar a ordem de execução ou apenas deslocar bytes entre ficheiros. O diagnóstico e as verificações de carregamento e pré-render são obrigatórios antes de aceitar a solução.

## Fontes técnicas

- [Tailwind CSS — detecção e exclusão de fontes](https://tailwindcss.com/docs/detecting-classes-in-source-files).
- [Vite 7 — opções de build e limite de blocos](https://v7.vite.dev/config/build-options).
- [React — limite de `renderToString` com Suspense](https://react.dev/reference/react-dom/server/renderToString).

## Verificações e resultado

- 2026-12-03: diagnóstico documental e leitura das fontes concluídos; nenhuma alteração de código executada.
- 2026-12-03: aprovação recebida; criada `codex/fix-avisos-css-bundle` num worktree próprio a partir de `af60993`. A alteração local anterior do Plano 135 permaneceu no workspace original, com SHA-256 `43867538F6A3442A9D168400DB2C77A62775BCF1089551261F8E82189EEB4254`.
- 2026-12-03: `npm ci` e build de referência confirmaram a regra CSS inválida e um único bloco JS de 538,70 kB (165,79 kB gzip), com 64 rotas. O `npm ci` assinalou 24 vulnerabilidades na árvore completa; uma auditoria de dependências de produção encontrou 8 (2 moderadas, 6 altas, 0 críticas). Não houve alteração de dependências neste plano.
- A exclusão `@source not "../plans"` eliminou a regra inválida do CSS gerado; as três classes `--tracking-hero-*` continuam presentes e os seus `padding-left` calculados foram observados no navegador. O CSS passou de 109,42 para 108,07 kB (gzip: 18,64 para 18,56 kB).
- O sourcemap de diagnóstico atribuiu cerca de 181 kB do JS gerado a `react-dom`. O modal foi diferido por `React.lazy` apenas quando existe `backgroundLocation`, fora das 64 rotas estáticas. Isso reduziu o bloco inicial para 534,39 kB e criou um bloco de 5,76 kB; ainda não era suficiente para retirar o aviso.
- Uma única divisão manual de `react-dom/client` criou `react-core` (191,82 kB; gzip 60,10 kB), bloco principal (341,70 kB; gzip 104,73 kB) e modal diferido (5,80 kB; gzip 2,25 kB). O total inicial comprimido de JS passou de 165,79 para 164,83 kB, com mais um pedido inicial que o Vite pré-carrega; o modal não aparece no HTML inicial. Nenhum bloco excede 500 kB, sem alteração do limite.
- `npm run lint`, `npm run build`, `npm test` (49/49) e `git diff --check` passaram. O build manteve 64 rotas, 5 URLs canónicos no sitemap e deixou de emitir os avisos de CSS inválido e bloco JS grande. O aviso Browserslist permanece, tal como planeado. Os testes ainda imprimem a porta WebSocket 24678 ocupada, sem falhas.
- QA em preview do build final: PT e EN, larguras de 375, 768 e 1440 px sem overflow; hero e regras tipográficas sem alteração visível; modal de projecto carregou sob pedido, fechou com `Escape` e devolveu o foco. Consola sem avisos/erros nas interacções verificadas. O hash da alteração local do Plano 135 no workspace original permaneceu igual.
- Sem merge, push ou publicação. A branch candidata é `codex/fix-avisos-css-bundle`.
- 2026-12-03: o Plano 145, aprovado separadamente, integrou esta branch em `main` e confirmou a publicação do build no domínio principal.
