# Relatório Final de Auditoria Independente da Fase 08 — `08-6-QA-FINAL-01` (`@agent-d`)

| Campo | Valor |
| --- | --- |
| **Task ID** | `08-6-QA-FINAL-01` (Etapa 2: Auditoria Final Transversal da Fase 08 + Quality Gate Completo) |
| **Agente** | `@agent-d` (Security & QA Auditor — `read-only` em `src/**`) |
| **Classe / Modelo** | `T1` · `Gemini 4 Neon (Medium)` |
| **Estado Final** | **FAILED** (`0` P0 · **`1` P1** · `1` P2 transitivo `npm audit`) |
| **Worktree / Branch** | `D:/projects/O+A Architecture and Planners/Main/oaworkspace-f086-qa-d` · `codex/f086-qa-final-agent-d` |
| **Candidato Integrado Auditado** | `8e5a2b7ba4e3faf376f57fe2fef84a4ffee7a702` (`A + B + C + D-prep + docs finais`, `30` ficheiros face a `b94e9ed`) |
| **Plano de Referência** | `plans/021-phase-08-product-refinement-and-user-experience.md` (`R-15`) |

---

## 1. Resumo Executivo e Parecer Final

- **Parecer:** **`FAILED`** devido a **`1` regressão P1 reproduzível no gate oficial `npm run test:e2e`** (`scripts/e2e-verify-entry.mjs:831` em `/workspace/team` a `1440px`), causada pela barra `team-quick-bar` (`lg:hidden`) em `TeamPage.tsx` que antecede os cartões no DOM e faz com que `<option value="usr-arq-02">ARQ-02 · Mateo Conti (Demo)</option>` oculto seja o primeiro match de `getByText(/Mateo Conti/i).first()`.
- **Restantes entregas da Fase 08.6 (`08-6-ONBOARDING-01`, `08-6-3D-A11Y-01` e `TaskBoardView`/`TechnicalLibrary`/`Reports` de `08-6-RESPONSIVE-01`):** **100% PASS** em `lint`, `build` (`0 B` 3D/motion em `dist/index.html`), `24/24` suites / `166/166` testes Vitest e na bateria Chromium ANTES vs DEPOIS (`0` `pageErrors`).
- **Correcção cirúrgica necessária para desbloqueio:** renderizar `team-quick-bar` condicionalmente apenas abaixo de `1024px` (à semelhança do modal `< 1280px` em `TechnicalLibraryPage`) ou colocá-la após a grelha no DOM com ordenação visual CSS (`order-first lg:order-none`), revalidando `npm run test:e2e`.

---

## 2. Quality Gate Completo sobre `8e5a2b7` (Resultados Reais)

| Verificação | Comando | Estado Real | Evidência Exacta |
| --- | --- | --- | --- |
| **Lint** | `npm run lint` (`eslint .`) | **PASS** (`exit 0`) | `0` erros, `0` avisos. |
| **Build de Produção** | `npm run build` (`tsc -b && vite build`) | **PASS** (`exit 0`) | `2 824` módulos em `14.65s`; `0` erros; `index-m_DFqTKi.js` = `79.60 kB` raw (`25.73 kB` gzip, `+0.74 kB` / `+0.24 kB` gz vs baseline `b94e9ed`); `ProjectModelEnginePage` = `98.16 kB` (`-0.43 kB` vs `98.59 kB`). |
| **Isolamento de Entrada (`dist/index.html`)** | Inspecção integral de `dist/index.html` | **PASS** | Apenas `index-m_DFqTKi.js`, `vendor-react-Bhi6XC7t.js`, `vendor-icons-DXH9TOi_.js`, `vendor-router-DtzEAF4P.js` e `index-BOCTS0_t.css`. **`0 B`** de `vendor-three`, `vendor-r3f`, `ModelViewerStage` ou `vendor-motion`. `<meta name="robots" content="noindex, nofollow" />` intacto. |
| **Testes Unitários & Integração** | `npm run test` (Vitest) | **PASS** (`exit 0`) | **`24/24` suites · `166/166` testes** passados em `70.57s` (inclui `onboardingExperience.test.tsx` `3/3`, `responsiveExperience.test.tsx` `4/4`, `modelEngine.test.tsx`). |
| **Auditoria de Dependências** | `npm audit --omit=dev --audit-level=high` | **FAIL** (`exit 1`) | `1 critical severity vulnerability` transitiva em `cross-spawn@7.0.0 - 7.0.6` (`GHSA-ghv9-86vm-4v8m`, via `@react-three/drei` → `cross-env`). `0` alterações em `package.json`/`package-lock.json` na Fase 08.6 (classificada como P2 externo de cadeia de dependências). |
| **E2E Completo (`11/11` Rotas)** | `OA_E2E_PORT=4194 npm run test:e2e` | **FAIL** (`exit 1`) | **P1-01:** timeout 30s em `scripts/e2e-verify-entry.mjs:831` (`getByText(/Mateo Conti/i).first()` resolveu para `<option value="usr-arq-02">` oculto dentro de `team-quick-bar` com `lg:hidden` em `1440px`). |
| **Verificação Chromium ANTES vs DEPOIS** | `verify-after-f086.mjs` (`vite preview --port 4174`) | **PASS** (`exit 0`) | Todos os alvos F08.6 validados em browser real (`0` `pageErrors`, `0` overflow horizontal). |
| **Ficheiros Protegidos** | `git diff b94e9ed..8e5a2b7 -- package.json package-lock.json scripts/e2e-verify-entry.mjs src/data/modelAssetRepository.ts src/features/model-viewer/glbInspector.ts` | **PASS** | Vazio (`0` alterações). `ADR-010`, `main` e `oaworkshop` intocados. |

---

## 3. Comparação Quantitativa ANTES (`b94e9ed`) vs DEPOIS (`8e5a2b7`)

| Alvo F08.6 | ANTES (`b94e9ed`) | DEPOIS (`8e5a2b7`) | Delta / Resultado |
| --- | --- | --- | --- |
| **Onboarding (`WorkspaceShell` + `Settings` + `Reset`)** | Ausente (`banner: false`) | Faixa não-bloqueante em 1.ª visita, 4 passos (`inert: true`), `completed`/`dismissed` persistidos após reload, reativação em Definições (`44px`), limpeza em `resetAllDemoData()` (`null`) | **PASS** (PT & EN) |
| **Notificações (`NotificationsPopover`)** | `8/8` botões a **`36px`** (`below44: 8`) | `9/9` botões com **`minHeight = 44px`** (**`below44: 0`**) | **`+8px` · 100% ≥ 44px** (**PASS**) |
| **3D Barra Flutuante (`1440×900`)** | `scrollWidth 1090 / 687px` (`scroll: true`) | **`687 / 687px`** (`scroll: false`, `Modo Imersivo` visível sem scroll) | **0px scroll interno** (**PASS**) |
| **3D Barra Flutuante (`768×1024`)** | `scrollWidth 836 / 672px` (`scroll: true`) | **`672 / 672px`** (`scroll: false`, `Modo Imersivo` visível sem scroll) | **0px scroll interno** (**PASS**) |
| **3D Barra Flutuante (`375×812`)** | `scrollWidth 650 / 303px` (`scroll: true`) | **`303 / 303px`** (`scroll: false`, `Modo Imersivo` visível sem scroll) | **0px scroll interno** (**PASS**) |
| **Task Board (`375×812`)** | `4475px` (`3` colunas empilhadas) | **`2528px`** (`role="tablist"`, `3` tabs, `minTabHeight: 50px`, `overflowX: false`) | **`-1947px` (`-43.5%`)** (**PASS**) |
| **Biblioteca Técnica (`768×1024` / `375×812`)** | `24/24` controlos `< 44px`; sem modal `< 1280px` | **`0/24` controlos `< 44px`**; modal acessível abre e fecha com `Escape`; `fileInputCount: 0` | **100% ≥ 44px + Modal** (**PASS**) |
| **Relatórios (`375×812`)** | Tabela `526 / 301px` (`scroll horizontal: true`) | **`mobileCardsVisible: true`**, **`tableHiddenOnMobile: true`**, `pageOverflowX: false` | **0px scroll tabela** (**PASS**) |
| **Bundle Entry (`index-*.js`)** | `78.86 kB` (`25.49 kB` gz) · `0 B` 3D/motion | `79.60 kB` (`25.73 kB` gz) · **`0 B` 3D/motion** | **`+0.24 kB` gz** (**PASS**) |

---

## 4. Tabela dos 15 Cenários Obrigatórios

| # | Cenário | Estado | Evidência Real |
| --- | --- | --- | --- |
| 1 | Login & Welcome (`R-03`) | **PASS** | `entryExperience.test.tsx` + `verify-after-f086.mjs` (`6/6` perfis, `0` passwords em `localStorage`). |
| 2 | Navegação & Pesquisa Global (`R-01`, `R-02`) | **PASS** | `workspaceShell.test.tsx` + `integrationPreview.test.tsx` (`01`..`11`, `0` leituras por tecla). |
| 3 | Onboarding — 1.ª Visita Não-Bloqueante | **PASS** | `bannerVisibleFirstVisit: true`, `onboardingExperience.test.tsx`. |
| 4 | Onboarding — 4 Passos & Conclusão (`ADR-008`) | **PASS** | `dialogInert: true`, 4 passos → `Concluir`, `completedPersisted: true`. |
| 5 | Onboarding — Dispensa & Reload | **PASS** | `dismissedPersisted: true`, `bannerHiddenAfterCompleteReload: true`, `bannerHiddenAfterDismissReload: true`. |
| 6 | Onboarding — Reativação em Definições | **PASS** | `Reativar guia introdutório` (`44px`) abre diálogo imediatamente; `enReactivateVisible: true`. |
| 7 | Reset Completo (`oa_workspace_onboarding_v1`) | **PASS** | `clearedOnReset: true` (`null` após `resetAllDemoData()`). |
| 8 | Teclado & Focus Trap (`Tab`/`Escape`/`inert`) | **PASS** | Verificado em Onboarding, Biblioteca modal (`768`/`375`), Notificações, GlobalSearch, DemoNoticeDialog. |
| 9 | Movimento Reduzido (`prefers-reduced-motion`) | **PASS** | `tokens.css` (`scroll-behavior: auto !important` em `[data-reduce-motion="reduce"]`) + `workspaceShell.test.tsx`. |
| 10 | Visualizador 3D (`R-13`, `R-15`, `ADR-010`) | **PASS** | `0px` scroll interno em `1440`/`768`/`375`, `Modo Imersivo` visível, `modelEngine.test.tsx`, `glbInspector.ts`/`modelAssetRepository.ts` intocados, `0 B` 3D em `dist/index.html`. |
| 11 | Task Board Mobile `375px` (`tablist`) | **PASS** | `2528px` (`-43.5%`), `3` tabs `50px`, `responsiveExperience.test.tsx`. |
| 12 | Biblioteca Técnica (`OBS-085-01`/`02`/`04`) | **PASS** | Modal `< 1280px` com `Escape`, `0/24` controlos `< 44px`, `0` `<input type="file">`. |
| 13 | Relatórios Responsivos `375px` | **PASS** | `mobileCardsVisible: true`, `tableHiddenOnMobile: true`, `0` overflow, `ADM`/`RHU` a `0`. |
| 14 | Notificações (`≥ 44px`) | **PASS** | `9/9` botões com `minHeight: 44px` (`below44Count: 0`). |
| 15 | Regressões F08.2–08.5 (`11/11` Rotas + `6/6` Perfis) | **FAIL (P1-01)** | Vitest `24/24` (`166/166`) PASS e `6/6` perfis válidos em Publicações/Studio Desk (`integrationPreview.test.tsx`), mas **`npm run test:e2e` falhou em `06 /workspace/team`** (`scripts/e2e-verify-entry.mjs:831`). |

---

## 5. Matriz de Aceitação Final (`11` Rotas × `6` Perfis × `PT/EN` × `375/768/1440`)

- **Combinações N/A justificadas:** `/login` autenticado (redirecciona por guarda), Modo Imersivo 3D fora de `/:id/model` (exclusivo WebGL `ADR-010`), upload binário em `07 Biblioteca` (`0` `<input type="file">`), e redundância cartesiana integral de 396 células idênticas coberta por validação ortogonal (`11/11` rotas × `3` viewports × `PT/EN` + `6/6` perfis nos fluxos dependentes de papel).
- **Estado por prancha no candidato `8e5a2b7`:**
  - `Entrada`, `01`, `02` (+`/model`), `03`, `04`, `05`, `07`, `08`, `09`, `10`, `11`: **PASS** nos critérios funcionais, responsivos (`375`/`768`/`1440`), `PT/EN` e unitários/integração.
  - **`06` `/workspace/team`:** **FAIL no gate oficial E2E (`P1-01`)** devido à ordem DOM de `team-quick-bar` (`lg:hidden`) em `1440px` (funcionalmente utilizável e verde em Vitest, mas bloqueia `scripts/e2e-verify-entry.mjs:831`).

---

## 6. Precisão do Âmbito de Acessibilidade (WCAG 2.2 AA)

Esta auditoria validou tecnicamente, por inspecção de código, testes Vitest/Testing Library e verificação automatizada em Chromium headless: semântica ARIA (`role="dialog"`, `aria-modal`, `role="tablist"`, `role="switch"`, `aria-expanded`, `aria-live`), gestão de foco (`useDialogFocusTrap`, `inert`, `Escape`, restauro de foco), alvos tácteis (`≥ 44px`), ausência de overflow horizontal (`375`/`768`/`1440`) e suporte a `prefers-reduced-motion`. **Não constitui certificação integral WCAG 2.2 AA com tecnologias de apoio humanas** (ex.: validação manual completa com leitores de ecrã NVDA/VoiceOver e auditoria cromática de todos os estados visuais), devendo essa distinção permanecer explícita na entrega final.

---

## 7. Achados Classificados (`P0` / `P1` / `P2`)

- **P0 (Bloqueantes de segurança/dados):** Nenhum (`0`).
- **P1 (Bloqueante de Quality Gate):** **`1`**
  - **`[P1-01]` Regressão no gate oficial `npm run test:e2e` em `src/features/studio-structure/TeamPage.tsx` (`scripts/e2e-verify-entry.mjs:831`):**
    - **Reprodução:** Executar `OA_E2E_PORT=4194 npm run test:e2e` sobre `8e5a2b7`. Ao navegar para `/workspace/team` em `1440×900`, `page.getByText(/Mateo Conti/i).first().waitFor({ state: 'visible' })` falha por timeout de `30 000ms` porque o primeiro nó no DOM correspondente é `<option value="usr-arq-02">ARQ-02 · Mateo Conti (Demo)</option>` dentro de `team-quick-bar` (`lg:hidden`, oculto em `1440px`).
    - **Correcção recomendada (`@agent-b`):** Renderizar `team-quick-bar` condicionalmente apenas abaixo de `1024px` (ex.: `matchMedia('(max-width: 1023px)')`, como em `TechnicalLibraryPage`), ou mover `team-quick-bar` no DOM para depois da grelha de colaboradores usando ordenação CSS (`flex flex-col` + `order-first lg:hidden`) para que os cartões visíveis precedam sempre o `<select>` oculto no DOM.
- **P2 (Risco externo de cadeia de dependências):** **`1`**
  - **`[P2-01]` Aviso transitivo `npm audit --omit=dev --audit-level=high` (`cross-spawn@7.0.0 - 7.0.6`, `GHSA-ghv9-86vm-4v8m`):**
    - Transitivo via `@react-three/drei` → `cross-env` (não introduzido na Fase 08.6; zero impacto em runtime browser/cliente, pois `cross-spawn` é biblioteca Node.js). Documentar ou avaliar `overrides`/upgrade em manutenção futura controlada.
