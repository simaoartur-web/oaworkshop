# Plano de Preparação e Baseline Final da Fase 08 — `08-6-QA-FINAL-01` (Etapa 1 · `@agent-d`)

| Campo | Valor |
| --- | --- |
| **Task ID** | `08-6-QA-FINAL-01` (Etapa 1: Preparação em Paralelo) |
| **Agente** | `@agent-d` (Auditor Independente — `read-only` em `src/**`) |
| **Classe / Modelo** | `T1` · `Gemini 4 Neon (Medium)` |
| **Baseline Canónica / SHA Comum** | `b94e9ed310adf0004fb73c433e92f22a1ec3abea` (`codex/f02-integration-preview`) |
| **Worktree / Branch** | `D:/projects/O+A Architecture and Planners/Main/oaworkspace-f086-qa-d` · `codex/f086-qa-final-agent-d` |
| **Evidências Temporárias (Fora do Repo)** | `%TEMP%\oa-audit-d-f086\baseline-f086-metrics.json` + `7` capturas em `%TEMP%\oa-audit-d-f086\baseline-shots\` |
| **Estado da Etapa 1** | **READY FOR STAGE 2** (matriz final `11×6×2×3`, `15` cenários obrigatórios e baseline `b94e9ed` quantificados) |

---

## 1. Matriz de Aceitação Final da Fase 08 (`11` Rotas × `6` Perfis × `2` Idiomas × `3` Viewports)

- **Espaço combinatório total:** `11` pranchas operacionais (`01`..`11`, mais Entrada `/login`+`/welcome` e sub-rotas `02` `/new`, `/:id`, `/:id/model`) × `6` perfis (`DIR-01`, `ARQ-02`, `GPR-03`, `URB-04`, `COM-05`, `INV-06`) × `2` idiomas (`PT`, `EN`) × `3` viewports (`375×812`, `768×1024`, `1440×900`).
- **Combinações Não Aplicáveis (N/A) e Justificação Explícita:**
  - *Alternância de perfil dentro de `/login` autenticado:* N/A (a guarda de rota redirecciona utilizadores autenticados para `/welcome` ou `/workspace` conforme `skipWelcomeOnLogin`).
  - *Modo Imersivo 3D em rotas sem WebGL (`01`, `03`–`11`):* N/A (exclusivo da sub-rota `/workspace/projects/:id/model` sob `ADR-010`).
  - *Upload binário em `07` Biblioteca Técnica:* N/A por contrato (`0` `<input type="file">`; estritamente metadados locais).
  - *Validação exaustiva de 396 células idênticas em browser:* na Etapa 2 a cobertura ortogonal garante **100% das `11/11` rotas** nos `3` viewports (`375`/`768`/`1440`) e `2` idiomas (`PT`/`EN`), **100% dos `6/6` perfis** nos fluxos sensíveis a papel (`Entrada`, `01 Studio Desk`, `02 Projectos`, `03 Tarefas`, `06 Equipa`, `08 Publicações`, `Onboarding` passo 1 adaptado ao perfil), complementada pela bateria Vitest + E2E completo.

| Prancha / Rota | Perfis Alvo (`6/6`) | Idiomas | Viewports | Critérios Principais de Aceitação na Etapa 2 |
| --- | --- | --- | --- | --- |
| **Entrada** (`/login`, `/welcome`) | `DIR-01`..`INV-06` (`6/6`) | `PT` / `EN` | `375` / `768` / `1440` | `0` overflow em `375px`, zero truncamento de perfis em `1440px`, CTA único above-the-fold em `/welcome`, zero passwords em `localStorage`. |
| **01 · Studio Desk** (`/workspace`) | `DIR-01`..`INV-06` (`6/6`) | `PT` / `EN` | `375` / `768` / `1440` | Faixa editorial de onboarding não-bloqueante em 1.ª visita; grelha `2×2`; pesquisa `Ctrl+K`; notificações com botões ≥ `44px`. |
| **02 · Projectos & 3D** (`/projects`, `/new`, `/:id`, `/:id/model`) | `DIR-01`, `ARQ-02`, `GPR-03` | `PT` / `EN` | `375` / `768` / `1440` | Barra flutuante 3D **sem scroll horizontal interno desnecessário**, `Modo Imersivo` visível de imediato + `Escape`, `ADR-010` intacto, `0 B` 3D em `dist/index.html`. |
| **03 · Tarefas** (`/workspace/tasks`) | `DIR-01`, `GPR-03`, `INV-06` | `PT` / `EN` | `375` / `768` / `1440` | **Task Board mobile (`375px`)** com navegação por coluna / redução acentuada face aos `4475px` da baseline; `FilterBar` `44px`; datas editoriais localizadas. |
| **04 · Calendário** (`/workspace/calendar`) | `DIR-01`, `GPR-03` | `PT` / `EN` | `375` / `768` / `1440` | Grelha mensal + Agenda Cronológica sem datas ISO cruas, contadores nos filtros, `0` overflow. |
| **05 · Departamentos** (`/workspace/departments`) | `DIR-01`, `URB-04` | `PT` / `EN` | `375` / `768` / `1440` | `9` unidades canónicas, acesso rápido em `768px`, `0` clipping, `ADM`/`RHU` a `0` honesto. |
| **06 · Equipa** (`/workspace/team`) | `DIR-01`..`INV-06` (`6/6`) | `PT` / `EN` | `375` / `768` / `1440` | `6` perfis, `Milan` em EN, email limpo, URL sync `?dept=`/`?member=`, `0` exposição de `demoAccessKey`. |
| **07 · Biblioteca Técnica** (`/workspace/library`) | `DIR-01`, `ARQ-02`, `INV-06` | `PT` / `EN` | `375` / `768` / `1440` | **Mobile/Tablet (`375px`/`768px`)**: detalhe acessível em modal/drawer ou fluxo sem scroll perdido e alvos ≥ `44px` (baseline = `24` controlos `< 44px`); `0` `<input type="file">`. |
| **08 · Publicações** (`/workspace/publications`) | `DIR-01`, `COM-05` | `PT` / `EN` | `375` / `768` / `1440` | Notas colapsáveis (`aria-expanded`), `PublicationPreviewDialog` PT/EN (`Escape` + restauro foco), `QuotaExceededError` → `role="alert"`. |
| **09 · Actividade** (`/workspace/activity`) | `DIR-01`, `COM-05` | `PT` / `EN` | `375` / `768` / `1440` | Botão `Fila editorial` restrito estritamente a `domain === 'publication'` (`1` ocorrência), datas localizadas, URL sync em montagem. |
| **10 · Relatórios** (`/workspace/reports`) | `DIR-01`, `GPR-03` | `PT` / `EN` | `375` / `768` / `1440` | **Mobile (`375px`)**: cartões responsivos/leitura sem tabela forçada de `526px` em scroll horizontal; KPI 5 alinhado; link `/workspace/projects`; exportação JSON (`URL.revokeObjectURL`). |
| **11 · Definições** (`/workspace/settings`) | `DIR-01`..`INV-06` | `PT` / `EN` | `375` / `768` / `1440` | Botão **`Reativar guia introdutório`** (≥ `44px`), `role="switch"`, `<details>` diagnóstico técnico, `resetAllDemoData()` limpa todas as chaves incluindo `oa_workspace_onboarding_v1`. |

---

## 2. Os 15 Cenários Obrigatórios de Validação (Etapa 2)

1. **Login & Welcome (`R-03`):** guarda de rota, `6` perfis demo, `/login` `375px` sem overflow, `/welcome` CTA above-the-fold, zero passwords em `localStorage`.
2. **Navegação & Pesquisa Global (`R-01`, `R-02`):** rail `01`..`11`, `Ctrl+K`, `0` copy obsoleta, `Abrir dossier`, `Perfil activo`, `0` leituras de `localStorage` por tecla.
3. **Onboarding — 1.ª Visita (`R-15`):** faixa editorial discreta e não-bloqueante no `WorkspaceShell` (`Iniciar guia (4 passos)` / `Ignorar`), sem bloquear cliques nem E2E.
4. **Onboarding — Fluxo 4 Passos & Conclusão (`R-15`):** diálogo modal (`ADR-008`: portal, `useDialogFocusTrap`, `inert`, `Escape`, restauro foco), navegação `Anterior`/`Seguinte`/`Concluir`, passo 1 adaptado ao perfil activo, persistência `completed` em `oa_workspace_onboarding_v1`.
5. **Onboarding — Dispensa & Reload (`R-15`):** clicar `Ignorar` grava `dismissed` e não volta a mostrar após `page.reload()` (nem após `completed`).
6. **Onboarding — Reativação em Definições (`R-15`):** em `/workspace/settings`, clicar `Reativar guia introdutório` (alvo ≥ `44px`) repõe o estado e abre o guia de imediato.
7. **Reset Completo de Demonstração (`R-11`, `R-15`):** `resetAllDemoData()` limpa integralmente todas as chaves `oa_workspace_*_v1` **incluindo `oa_workspace_onboarding_v1`** e a sessão, sem importar código pesado no entry.
8. **Navegação por Teclado & Focus Trap (`WCAG 2.2 AA`):** `Tab`/`Shift+Tab`/`Escape` em `Onboarding`, `GlobalSearch`, `NotificationsPopover`, `PublicationPreviewDialog`, `TechnicalReferenceDialog` e drawer móvel; `focus-visible` visível.
9. **Movimento Reduzido (`prefers-reduced-motion` + `reduceMotionOverride`):** respeitado em animações/transições e no palco 3D sem bloquear interacções.
10. **Visualizador 3D (`R-13`, `R-15`, `ADR-010`):** barra flutuante **sem scroll horizontal interno desnecessário** em `1440`/`768`/`375`, `Modo Imersivo` visível de imediato + `Escape`, `.skp` documental, limite `50 MB`, revogação `ObjectURL`, **`0 B`** de 3D em `dist/index.html`.
11. **Task Board Mobile `375px` (`R-15`):** redução acentuada de altura face aos `4475px` da baseline e ergonomia táctil limpa.
12. **Biblioteca Técnica Mobile/Tablet `375px`/`768px` (`R-14`, `R-15`):** detalhe acessível sem perda de contexto, alvos tácteis ≥ `44px` (baseline = `24` controlos `< 44px`), `0` `<input type="file">`.
13. **Relatórios Responsivos `375px` (`R-10`, `R-15`):** leitura limpa sem scroll horizontal forçado de `526px`, preservação de `ADM`/`RHU` a `0` e exportação JSON.
14. **Notificações Alvos Tácteis (`R-15`):** botões de acção (`Marcar como lida`, `Abrir secção`) normalizados para **`min-h-[44px]`** (baseline = `36px`) sem overflow em `375px`/`768px`.
15. **Regressões F08.2–08.5 (`11/11` Rotas + `6/6` Perfis):** `lint`, `build` (+ delta de bundle vs `b94e9ed`), `test` (100% PASS), `npm audit --omit=dev --audit-level=high` (`0`), `test:e2e` (`11/11` rotas PASS).

---

## 3. Evidências Reais da Baseline (`b94e9ed310adf0004fb73c433e92f22a1ec3abea`)

Recolhidas em Chromium real (`vite preview --port 4174`, `0` `pageErrors`, `7` capturas em `%TEMP%\oa-audit-d-f086\baseline-shots\`):

| Alvo F08.6 | Medição Real na Baseline (`b94e9ed`) | Meta de Aceitação na Etapa 2 |
| --- | --- | --- |
| **Onboarding (`WorkspaceShell`)** | `onboardingBannerPresent: false` | Faixa não-bloqueante em 1.ª visita + diálogo 4 passos + `oa_workspace_onboarding_v1`. |
| **Notificações (`NotificationsPopover`)** | `8/8` botões de acção com **`height = 36px`** (`below44Count: 8`) | `minHeight >= 44px` (`below44Count: 0`), sem overflow em `375px`/`768px`. |
| **3D Barra Flutuante (`1440×900`)** | `scrollWidth = 1090px` vs `clientWidth = 687px` (**`hasInternalHorizontalScroll: true`**, `+403px`) | `hasInternalHorizontalScroll: false` + `Modo Imersivo` visível de imediato. |
| **3D Barra Flutuante (`768×1024`)** | `scrollWidth = 836px` vs `clientWidth = 672px` (**`hasInternalHorizontalScroll: true`**, `+164px`) | `hasInternalHorizontalScroll: false` + `Modo Imersivo` visível de imediato. |
| **3D Barra Flutuante (`375×812`)** | `scrollWidth = 650px` vs `clientWidth = 303px` (**`hasInternalHorizontalScroll: true`**, `+347px`) | `hasInternalHorizontalScroll: false` + `Modo Imersivo` visível de imediato. |
| **Task Board (`375×812`)** | `mainScrollHeight = 4475px` (`3` colunas empilhadas) | Redução acentuada de altura / navegação focada por coluna em mobile. |
| **Biblioteca Técnica (`768×1024` / `375×812`)** | `3164px` / `5835px` · **`24/24` controlos de cartão `< 44px`** | Alvos ≥ `44px` (`below44` reduzido para `0`) + detalhe acessível sem perda de contexto. |
| **Relatórios (`375×812`)** | Tabela `tableScrollWidth = 526px` vs `wrapperClientWidth = 301px` (**`tableRequiresHorizontalScroll: true`**) | Vista mobile responsiva sem scroll horizontal forçado da tabela (`0` overflow). |
| **Bundles Baseline (`b94e9ed`)** | `index`: `78.86 kB` (`25.49 kB` gz) · `ProjectModelEnginePage`: `98.59 kB` (`23.72 kB` gz) · `ModelViewerStage`: `8.88 kB` (`3.35 kB` gz) · `vendor-three`: `798.92 kB` · `vendor-r3f`: `192.65 kB` · `vendor-motion`: `122.74 kB` · `dist/index.html`: **`0 B`** de 3D/motion | Manter **`0 B`** de 3D/motion em `dist/index.html` e sem regressão relevante no entry `index-*.js`. |

---

## 4. Riscos de Integração (`A + B + C`) a Vigiar na Etapa 2

1. **Onboarding vs E2E (`@agent-a`):** a faixa inicial no `WorkspaceShell` não pode cobrir botões do cabeçalho/rail nem disparar modal automático que intercepte cliques de `scripts/e2e-verify-entry.mjs`.
2. **Entry Bundle (`@agent-a`):** `WorkspaceSessionContext.tsx` deve limpar `oa_workspace_onboarding_v1` apenas por chave literal + evento leve, sem importar o modal de onboarding estaticamente para o entry.
3. **Alvos Tácteis vs Overflow (`@agent-b` e `@agent-c`):** elevar botões para `min-h-[44px]` em `NotificationsPopover`, `TechnicalLibrary` e `ModelViewerControls` não pode reintroduzir overflow horizontal em `375px`.
4. **Isolamento:** `package.json`, `scripts/e2e-verify-entry.mjs`, `main` e o website público `oaworkshop` devem permanecer `100%` intocados.
