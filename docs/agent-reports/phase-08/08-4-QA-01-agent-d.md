# Relatório de Auditoria Independente — `08-4-QA-01` (`@agent-d`)

| Campo | Valor |
| --- | --- |
| **Task ID** | `08-4-QA-01` |
| **Agente** | `@agent-d` (Security & QA Auditor) |
| **Classe de tarefa** | `T1` (Moderada) |
| **Modelo / esforço utilizado** | `Gemini 4 Neon (Medium)` |
| **Estado final** | **PASSED** (`0` P0 · `0` P1 · `0` P2) |
| **Worktree de auditoria** | `D:/projects/O+A Architecture and Planners/Main/oaworkspace-f084-qa-agent-d` |
| **Branch de entrega QA** | `codex/f084-qa-agent-d` |
| **Intervalo auditado** | `1a6008c..8a851f3af7c3005384bb4744b070f342824118df` (`28` ficheiros, Fase 08.4 integrada: `08-4-CORE-01` + `08-4-3D-01`) |
| **Plano de referência** | `plans/021-phase-08-product-refinement-and-user-experience.md` (`R-06`, `R-07`, `R-08`, `R-13`) |

---

## 1. Resumo Executivo

A auditoria independente de código, segurança (`ADR-010`), acessibilidade (WCAG 2.2 AA), paridade PT/EN e contratos sobre o candidato integrado `8a851f3af7c3005384bb4744b070f342824118df` (`08-4-CORE-01` + `08-4-3D-01`) concluiu com parecer **PASSED** (`0` P0 · `0` P1 · `0` P2). Todos os objectivos de `R-06`, `R-07`, `R-08` e `R-13` foram verificados directamente no diff integrado, com preservação absoluta de `ADR-010`, dos contratos `src/data/*Types.ts`, de `package.json`, de `scripts/e2e-verify-entry.mjs` e do isolamento face a `main` e ao website público `oaworkshop`.

---

## 2. Evidências da Checklist Independente (`08-4-QA-01`)

### 2.1 `R-06` — Studio Desk (`/workspace`) — **PASS**

- **`QuickActionsBar.tsx` & `StudioDeskPage.tsx`**: eliminada a faixa secundária redundante, removido o comutador duplicado `Modo Editorial | Lista Técnica` (mantido exclusivamente em `ProjectOverviewPanel.tsx`) e removidos da renderização os badges `PLANNED` obsoletos (`futureViewerLabel` / `futurePublishLabel` confirmados com `0` ocorrências em `src/features/studio-desk/*.tsx`).
- **`StudioOpening.tsx`**: deduplicada a etiqueta `papel / departamento` quando idênticas; títulos prioritários com `line-clamp-2 leading-snug` em vez de truncamento rígido.
- **`ProjectOverviewPanel.tsx`**: grelha equilibrada `grid-cols-1 md:grid-cols-2` (`2×2` limpo).

### 2.2 `R-07` — Projectos (`/workspace/projects`, `/:id`, `/new`) — **PASS**

- **`ProjectGalleryView.tsx`**: deduplicação de etiquetas `disciplina · departamento`, ocultação de `Por função (0)` sem correspondência, fallback visual arquitectónico (`oa-drafting-grid` via `onError`) sem caixas pretas vazias e `formatStudioBaseLabel` nos cartões.
- **`ProjectDossierView.tsx`, `ProjectDossierShellPage.tsx` & `project-experience/i18n.ts`**: remoção de gatilhos duplicados (`+ Adicionar informação` na aba Documentação e `Abrir Câmara 3D` duplicado na faixa inferior), remoção da copy obsoleta *"previstos apenas na Fase 04"* (`0` ocorrências no grep de código), preservando o gatilho único de Vista 3D compatível com E2E.
- **`ProjectCreationWizard.tsx`**: Passo 1 compactado (`Cancelar` e `Seguinte` above-the-fold em `1440×900`) e breadcrumb contextual `Projectos / Novo Projecto` / `Projects / New Project`.

### 2.3 `R-08` — Tarefas & Calendário (`/workspace/tasks`, `/workspace/calendar`) — **PASS**

- **`TasksPage.tsx` & `TaskBoardView.tsx`**: preenchimento sólido terracota (`#A65D4A`) reservado para a acção primária; botões secundários `Concluir` contidos (`border-[#A65D4A]/70 bg-[#1B1311] hover:bg-[#A65D4A]`).
- **`CalendarPage.tsx`**: contadores dinâmicos `({kindCounts[kind]})` nos filtros de tipo com estado activo contido (`border-[#A65D4A]/80 bg-[#A65D4A]/18`), grelha mensal compacta (`min-h-[52px] sm:min-h-[66px]`), indicador localizado `+N evento(s)` / `+N event(s)` em dias densos e Agenda Cronológica expandida para `xl:grid-cols-3`.

### 2.4 `R-13` — Motor 3D (`/workspace/projects/:id/model`) & Segurança `ADR-010` — **PASS**

- **Experiência Imersiva & Acessibilidade (`ArchitecturalModelViewer.tsx`, `ProjectModelEnginePage.tsx`, `ModelViewerControls.tsx`, `ModelViewerStage.tsx`, `ModelEngineStageSlot.tsx`):**
  - Modo imersivo (`data-immersive`, `aria-pressed`) com faixa de saída explícita (`model-engine-exit-immersive`) e listener `keydown` de saída por **`Escape`** (`ArchitecturalModelViewer.tsx:131-143`), sincronizando resize R3F (`requestAnimationFrame` → `resize`).
  - Controlos flutuantes compactos (`ModelViewerControls.tsx`): `role="toolbar"`, `role="group"`, faixa única (`flex-nowrap overflow-x-auto`), todos os alvos **`min-h-[44px] min-w-[44px]`**, `aria-label` e `aria-pressed` completos, contraste AA em `#0A0A0A/95` (`58px` de altura vs `518px` anterior em `375px`).
  - Painéis recolhíveis com **`aria-expanded` e `aria-controls`** verificados no código (`ArchitecturalModelViewer.tsx:921-922, 992-993` para `Inspector` e `ProjectModelEnginePage.tsx:301-302` para `Ficheiros & Notas`), expandidos por omissão `≥ 1024px` e recolhidos `< 1024px`.
  - Navegação única: um único `<Link>` `Voltar ao Dossier` no cabeçalho compacto; links duplicados suprimidos em modo embutido.
  - Preenchimento do `<canvas>` confirmado `≥ 99%` em `1440px` (`707×638` → `1 144×766` imersivo), `768px` (`692×518` → `742×890` imersivo) e `375px` (`323×418` → `357×678` imersivo).
- **Preservação Absoluta de `ADR-010`:**
  - `git diff 1a6008c..8a851f3 -- src/features/model-viewer/glbInspector.ts src/features/model-engine/useProjectModelEngine.ts src/data/modelAssetRepository.ts`: **vazio (`0` alterações)** — `.skp` permanece estritamente documental (nunca carregável em WebGL), allowlist de extensões/MIME, cabeçalho GLB, limite `50 MB` e ciclo `ObjectURL` + `URL.revokeObjectURL` permanecem 100% intactos.
  - Lazy loading preservado (`LazyModelViewerStage` via `import('./ModelViewerStage')`), garantindo **`0 B`** de `vendor-three`, `vendor-r3f` e `ModelViewerStage` no bundle de entrada (`dist/index.html`).

### 2.5 Paridade PT/EN, Contratos & Isolamento — **PASS**

- Paridade bilingue PT/EN verificada em `model-viewer/i18n.ts`, `model-engine/i18n.ts`, `project-experience/i18n.ts`, `CalendarPage.tsx` e `formatStudioBaseLabel` (`Milão` → `Milan` em EN).
- `git diff 1a6008c..8a851f3 -- package.json package-lock.json "src/data/*Types.ts" scripts/e2e-verify-entry.mjs`: **vazio** (`0` dependências novas, `0` alterações de contratos canónicos, `0` alterações em E2E).
- Zero ocorrências de `dangerouslySetInnerHTML` no diff; isolamento absoluto face a `main` e ao website público `oaworkshop`.

---

## 3. Achados Classificados (`P0` / `P1` / `P2`)

- **P0 (Bloqueantes):** Nenhum (`0`).
- **P1 (Críticos):** Nenhum (`0`).
- **P2 (Menores):** Nenhum (`0`). *(Nota informativa opcional: as chaves `futureViewerLabel`/`futurePublishLabel` em `src/features/studio-desk/i18n.ts` deixaram de ter uso em JSX e podem ser removidas numa limpeza futura.)*

---

## 4. Parecer Final

- **Estado:** **PASSED** (`0` P0 · `0` P1 · `0` P2).
- O candidato integrado `8a851f3af7c3005384bb4744b070f342824118df` cumpre integralmente os requisitos da **Fase 08.4** (`R-06`, `R-07`, `R-08`, `R-13`) e está **aprovado para integração**.
