# Mapa do projecto

> **Finalidade:** localizar responsabilidades sem explorar repetidamente todo o repositório.
> **Regra:** actualizar este mapa na mesma alteração que cria, move, elimina ou redefine um ficheiro.

## Entrada rápida por tarefa

| Tarefa | Começar por | Consultar também |
|---|---|---|
| Alterar rotas ou estrutura global | `src/App.tsx` | `src/main.tsx`, páginas afectadas |
| Alterar a página inicial | `src/pages/Home.tsx` | `src/components/home/`, `src/data/projects.ts` |
| Diagnosticar autoplay ou controlos do slideshow | `src/components/home/WorkshopSection.tsx` | `HeroSection.tsx`, `WorkshopTabs.tsx`, `workshop.css`, Plano 135 |
| Alterar listagem de projectos | `src/pages/Projects.tsx` | `src/data/projects.ts`, `src/pages/ProjectDetail.tsx` |
| Alterar cabeçalho ou navegação | `src/components/layout/Header.tsx` | `src/App.tsx`, `src/locales/` |
| Alterar rodapé | `src/components/layout/Footer.tsx` | `src/locales/` |
| Alterar aparência global | `src/index.css` | `docs/DESIGN_SYSTEM.md` |
| Planear, rever ou implementar design/UI/UX | `docs/DESIGN_SYSTEM.md` | `docs/OA_Design_Mastery_Playbook.md`, `docs/DESIGN_STUDY.md`, plano da tarefa |
| Alterar textos PT/EN | `src/locales/pt.ts`, `src/locales/en.ts` | `src/i18n.ts`, `docs/CONTENT_GUIDE.md` |
| Alterar dados de projectos | `src/data/projects.ts` | páginas e mapas consumidores |
| Alterar equipa e perfis | `src/components/home/TeamSection.tsx`, `src/data/team.ts` | `TeamMember.tsx`, `TeamAvatar.tsx`, `TeamProfilePanel.tsx`, `team.css`, `src/locales/` |
| Alterar imagens públicas | `public/` | componente consumidor, `docs/CONTENT_GUIDE.md` |
| Alterar publicação | `.github/workflows/deploy.yml` | `vite.config.ts`, `CNAME`, `public/CNAME` |
| Alterar metadados e dados estruturados SEO | `src/seo/metadata.ts` | `src/seo/DocumentHead.tsx`, `scripts/prerender.mjs`, `tests/seo-verification.test.mjs`, plano SEO aplicável |
| Preparar trabalho novo | `plans/README.md` | `AGENTS.md`, modelo de plano |
| Criar um prompt | `prompts/README.md` | modelo em `prompts/templates/` |

## Raiz e configuração

| Caminho | Responsabilidade | Estado |
|---|---|---|
| `README.md` | visão geral, arranque e fontes de verdade | activo |
| `AGENTS.md` | regras obrigatórias dos agentes | activo |
| `CONTRIBUTING.md` | fluxo de contribuição, branches e integração | activo |
| `PROJECT_MAP.md` | este índice estrutural | activo |
| `package.json` | scripts e dependências do front-end | activo |
| `package-lock.json` | resolução reprodutível das dependências | gerado, versionado |
| `vite.config.ts` | configuração do Vite e base pública | activo |
| `eslint.config.js` | análise estática de TypeScript e React | activo |
| `postcss.config.js` | integração PostCSS/Tailwind | activo |
| `tsconfig.json` | referências dos projectos TypeScript | activo |
| `tsconfig.app.json` | TypeScript da aplicação | activo |
| `tsconfig.node.json` | TypeScript das ferramentas | activo |
| `index.html` | documento HTML de entrada | activo |
| `CNAME`, `public/CNAME` | domínio personalizado no GitHub Pages | activo; manter sincronizados |

## Aplicação

| Caminho | Responsabilidade | Consumidores principais |
|---|---|---|
| `src/main.tsx` | montagem React, `BrowserRouter`, hidratação, estilos e i18n | navegador |
| `src/entry-server.tsx` | ponto de entrada SSR para pré-renderização estática multi-rota | `scripts/prerender.mjs` |
| `src/App.tsx` | estrutura global, rotas e transições entre páginas | `src/main.tsx`, `src/entry-server.tsx` |
| `src/index.css` | tokens Tailwind, estilos base e utilitários globais | `src/main.tsx` |
| `src/i18n.ts` | inicialização e selecção de idioma (com suporte a rotas URL) | aplicação inteira |
| `src/seo/routes.ts` | resolução de rotas bilingues e links canónicos | `Header.tsx`, `Footer.tsx`, SEO |
| `src/seo/metadata.ts` | metadados tipados, Open Graph, Twitter, Organization e identidade WebSite exclusiva da raiz | `DocumentHead.tsx`, prerender |
| `src/seo/DocumentHead.tsx` | actualização dinâmica de títulos/metadados e reconciliação dos scripts Organization/WebSite por rota | `src/App.tsx` |
| `src/vite-env.d.ts` | tipos de ambiente do Vite | TypeScript |

## Páginas

| Caminho | Responsabilidade |
|---|---|
| `src/pages/Home.tsx` | composição da página inicial e das secções temáticas |
| `src/pages/About.tsx` | página institucional dedicada O+A (história, visão, missão e objectivos) |
| `src/pages/Projects.tsx` | catálogo geral de projectos |
| `src/pages/ProjectDetail.tsx` | detalhe de um projecto identificado pela rota |
| `src/pages/NotFound.tsx` | resposta 404 bilingue com directiva noindex |

Não existe página administrativa. Qualquer proposta para a criar exige novo plano e a revogação aprovada da decisão front-end primeiro.

## Componentes

| Zona | Ficheiros | Responsabilidade |
|---|---|---|
| `src/components/layout/` | `Header.tsx`, `Footer.tsx` | navegação e enquadramento persistente |
| `src/components/home/HeroSection.tsx` | abertura institucional com fundo `#ED7D31`, símbolo O+A interactivo e entrada para `#workshop` | página inicial |
| `src/components/home/WorkshopSection.tsx` | secção Architecture / Urban Planning / Research com autoplay contínuo de 12 segundos, sem Play/Pause e sem pausa por hover/foco | página inicial |
| `src/components/home/WorkshopTabs.tsx` | navegação inferior em 3 colunas sobre fundo preto com linha temporal contínua progressiva, etiqueta `DESTAQUE` e suporte por teclado | WorkshopSection |
| `src/components/home/workshop.css` | estilos locais do Protótipo 01 (palco 78%, barra inferior 22%, linha progressiva contínua, responsividade e movimento reduzido) | WorkshopSection |
| `src/components/home/StudioAboutSection.tsx` | secção institucional `+ WORKSHOP` com fotografia do escritório, botão `About` → `/about`, retrato P&B dos fundadores e citação oficial | página inicial |
| `src/components/home/studio-about.css` | estilos dedicados da secção institucional `+ WORKSHOP` e botão `About` (grelha 70/30 desktop, tablet e mobile) | StudioAboutSection |
| `src/components/home/ProjectsSection.tsx` | secção `+ PORTFOLIO` com barra de 8 filtros e cartões clicáveis ligados a `PORTFOLIO_PROJECTS` abrindo modal com preservação de scroll | página inicial |
| `src/components/home/PortfolioProjectModal.tsx` | painel/modal imersivo quase fullscreen (`~94vw × 90dvh`) com ficha técnica, scroll interno, `Escape` e sincronização de URL | App, ProjectsSection |
| `src/components/home/portfolio.css` | estilos locais da secção `+ PORTFOLIO`, cartões clicáveis e modal imersivo | ProjectsSection, PortfolioProjectModal |
| `src/components/home/CategoryMapSection.tsx` | mapa e cartões por disciplina | legado desacoplado de `Home.tsx` (R04); preservado no repositório |
| `src/components/home/NewsSection.tsx` | carrossel editorial/notícias locais | legado desacoplado de `Home.tsx` (R04); preservado no repositório |
| `src/components/home/ContactSection.tsx` | informação e acção de contacto | página inicial |
| `src/components/home/ExpertiseSection.tsx` | apresentação de competências | disponível; confirmar consumidor antes de alterar |
| `src/components/home/StatsSection.tsx` | indicadores animados | secções da página inicial |
| `src/components/home/TeamSection.tsx` | secção editorial `Our Team` com direcção conjunta permanente, botão interactivo `Discover our team` e lista expansível de seis colaboradores | página inicial, depois de `+ PORTFOLIO` e antes de Contactos |
| `src/components/home/TeamMember.tsx` | perfil resumido, numeração dos cinco colaboradores sem fotografia e abertura acessível por pessoa | TeamSection |
| `src/components/home/TeamAvatar.tsx` | estados de carregamento do retrato local e iniciais automáticas, incluindo falha de imagem | TeamMember, TeamProfilePanel |
| `src/components/home/TeamProfilePanel.tsx` | diálogo lateral com informação e ligações sociais, foco, fecho e restauro de scroll | TeamSection |
| `src/components/home/team.css` | estilos exclusivos da equipa, cards da direcção, grelha responsiva 4+2 dos colaboradores, retratos e diálogo, movimento reduzido | TeamSection |

## Dados, idiomas e recursos

Equipa: `src/data/team.ts` contém identificadores, nomes públicos, referências tipadas de cargo/categoria/biografia, imagem opcional, ligações HTTPS confirmadas, liderança e ordem editorial. Os dois membros da direcção e Imran têm retratos locais; os outros cinco colaboradores usam `image: null`, cards tipográficos na lista e monogramas no diálogo de perfil. Os textos pertencem a `src/locales/pt.ts` e `src/locales/en.ts`. Não existe serviço remoto de perfis ou redes sociais.

| Caminho | Responsabilidade | Regra de alteração |
|---|---|---|
| `src/data/projects.ts` | fonte local tipada de identificadores, recursos, marcador de imagem e localização de projectos | manter identificadores únicos; conteúdo público traduzível pertence a `src/locales/` |
| `src/locales/en.ts` | textos da interface em inglês | manter as mesmas chaves de `pt.ts` |
| `src/locales/pt.ts` | textos da interface em português | seguir `docs/CONTENT_GUIDE.md` |
| `public/logo.png` | logótipo público | não substituir sem validação visual |
| `public/favicon.png` | favicon quadrado de 192 × 192 px derivado do logótipo original | regenerar com `scripts/generate-seo-assets.mjs`; preservar a marca |
| `public/images/project-placeholder.png`, `public/images/project-placeholder.webp` | marcador neutro de imagem indisponível para o projecto demonstrativo Vancouver | sem fotografia atribuída a uma obra; fonte PNG gerada e WebP derivado pelo pipeline existente |
| `public/images/` | imagens locais por tema e equipa | optimizar e fornecer texto alternativo no consumidor |

## Documentação e processo

| Caminho | Responsabilidade |
|---|---|
| `docs/DESIGN_SYSTEM.md` | filosofia visual, tokens e comportamento |
| `docs/OA_Design_Mastery_Playbook.md` | playbook original integral; princípios gerais de design e UX |
| `docs/DESIGN_STUDY.md` | estudo aplicado à O+A, fontes, limitações e método de auto-estudo |
| `docs/CONTENT_GUIDE.md` | voz, idiomas, conteúdo e imagens |
| `docs/QUALITY.md` | verificações técnicas, visuais e de acessibilidade |
| `docs/decisions/` | decisões arquitecturais duradouras |
| `docs/decisions/0002-identidade-website-json-ld.md` | identidade WebSite estável na raiz, separada de Organization e invariável por idioma |
| `docs/decisions/0003-autoplay-workshop-sem-playback.md` | autoplay contínuo de 12 segundos sem pausa por hover/foco, linha progressiva, retirada de Play/Pause e excepção WCAG 2.2 SC 2.2.2 |
| `plans/` | planos numerados, aprovação e estado |
| `plans/080-seo-infraestrutura-indexacao.md` | plano de infraestrutura SEO, indexação orgânica e pré-renderização |
| `plans/082-seo02-en-first-correcao.md` | execução aprovada SEO-02 EN-first: inglês, marcador neutro de Vancouver, metadados de imagens e favicon |
| `plans/084-seo03-identidade-resultados.md` | SEO-03 canónico, integrado e publicado: identidade WebSite exclusiva da raiz; Organization, idiomas e indexação preservados e verificados em produção |
| `plans/124-design-mastery-playbook.md` | integração das referências de design nas instruções dos agentes |
| `plans/134-performance-imagens-autoplay-fades.md` | plano R06: pipeline de optimização Sharp, autoplay robusto e crossfades |
| `plans/135-slideshow-autoplay-sem-playback.md` | execução anterior da correcção do autoplay e retirada de Play/Pause |
| `plans/136-revisao-landing-oa-nov2026.md` | revisão editorial, visual e funcional da landing page O+A (Lotes 1–3) |
| `plans/137-refinamento-our-team-colaboradores.md` | refinamento editorial e visual da secção `Our Team` (colaboradores, 6 fotografias reais, faixa de 6 colunas em desktop) |
| `plans/138-retratos-reais-e-equipa-sem-fotos.md` | substituição concluída dos retratos da direcção e apresentação dos colaboradores sem fotografias |
| `plans/139-retrato-imran-jafar.md` | associação concluída do retrato fornecido a Imran, mantendo os restantes colaboradores sem fotografia |
| `plans/140-integracao-landing-main.md` | integração local concluída dos Planos 135–139 em `main`, sem push ou publicação |
| `plans/141-colaboradores-editoriais-cinco-mais-imran.md` | redesenho concluído de cinco perfis tipográficos em fila e retrato de Imran em área separada |
| `plans/142-dm-01-1-refinamento-editorial-our-team.md` | refinamento concluído dos cards da direcção e grelha 4+2 de colaboradores, com elementos globais protegidos |
| `plans/143-publicacao-dm-01-1-main.md` | integração canónica e publicação dos Planos 135–142 no GitHub Pages, com verificação no domínio principal |
| `plans/144-correcao-avisos-css-bundle.md` | correcção canónica e publicada dos avisos de CSS inválido e bloco JavaScript acima de 500 kB |
| `plans/145-publicacao-correcao-css-bundle-main.md` | integração canónica e publicação da correcção do Plano 144, com verificação no domínio principal |
| `prompts/` | normas e modelos de prompts |

## Publicação

| Caminho | Responsabilidade |
|---|---|
| `scripts/optimize-images.mjs` | pipeline Sharp de conversão para WebP e geração de variantes responsivas |
| `scripts/generate-seo-assets.mjs` | comando de manutenção Sharp para reproduzir favicon e marcador neutro aprovados no Plano 082, sem alterar os recursos originais |
| `scripts/prerender.mjs` | pré-renderização estática multi-rota, emissão condicional de Organization/WebSite e geração de sitemap.xml |
| `public/robots.txt` | directivas de rastreio para motores de busca e endereço do sitemap |
| `.github/workflows/deploy.yml` | instala, compila e publica `dist/` no GitHub Pages em alterações de `main` |

## Testes e verificação

| Caminho | Responsabilidade |
|---|---|
| `tests/seo-verification.test.mjs` | testes de pré-renderização, metadados, idiomas, servidor estático, rotas legadas, regressões SEO-02 e identidade WebSite SEO-03 |
| `tests/slideshow-regression.test.mjs` | testes de regressão do slideshow (12 s, ausência de Play/Pause, continuidade sem pausa por hover/foco, linha progressiva e movimento reduzido) |

## Caminhos deliberadamente inexistentes

- `backend/` — removido; proibido durante a fase front-end primeiro.
- páginas e clientes do CMS anterior — removidos; não fazem parte da árvore activa.
- `.env.example` — removido por não existirem variáveis de ambiente necessárias.

## Exclusões de exploração

Não inspeccionar por rotina:

- `node_modules/` — dependências instaladas;
- `dist/` — resultado gerado da compilação;
- `.git/` — armazenamento interno do Git.

Usar `rg` e caminhos específicos quando o mapa não for suficiente.
