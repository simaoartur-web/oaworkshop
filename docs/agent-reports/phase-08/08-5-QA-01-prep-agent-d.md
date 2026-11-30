# Plano de Preparação e Baseline — `08-5-QA-01` (Etapa 1 · `@agent-d`)

| Campo | Valor |
| --- | --- |
| **Task ID** | `08-5-QA-01` (Etapa 1: Preparação em Paralelo) |
| **Agente** | `@agent-d` (Auditor Independente — `read-only` em `src/**`) |
| **Classe / Modelo** | `T1` · `Gemini 4 Neon (Medium)` |
| **Baseline Canónica / SHA Comum** | `230bae1c3c7dabd7c39ac305ba9d06ac67808ec9` · `dab34e903a692575a1f9d571dd880fbe45947349` |
| **Worktree / Branch** | `D:/projects/O+A Architecture and Planners/Main/oaworkspace-f085-qa-d` · `codex/f085-qa-agent-d` |
| **Evidências Temporárias (Fora do Repo)** | `%TEMP%\oa-audit-d-f085\baseline-f085-metrics.json` + `21` capturas em `%TEMP%\oa-audit-d-f085\baseline-shots\` |
| **Estado da Etapa 1** | **READY FOR STAGE 2** (baseline medida, matriz de aceitação e riscos de integração documentados) |

---

## 1. Matriz de Aceitação da Fase 08.5 (`R-09`, `R-10`, `R-11`, `R-14`)

| Requisito | Módulo(s) / Ficheiro(s) | Critérios Objectivos de Aceitação (Etapa 2) | Evidência / Validação Alvo |
| --- | --- | --- | --- |
| **`R-09`** (`@agent-a`) | `05` Departamentos (`DepartmentsPage.tsx`) · `06` Equipa (`TeamPage.tsx`) | 1) Zero clipping de `COLABORADORES` na faixa KPI de `05`; 2) Zero quebra a meio da palavra de `CORREIO DEMO` em `06` (`break-all`/layout limpo); 3) Painéis vazios/1-membro compactados em `05` sem grandes vazios; 4) Acesso rápido à ficha do departamento seleccionado em `768px` sem percorrer 9 linhas; 5) Preservação de `FilterBar`, permissões demo e URL sync (`?dept=`, `?member=`). | Medição DOM + capturas `1440`/`768`/`375` + `studioStructureExperience.test.tsx` + `test:e2e`. |
| **`R-14`** (`@agent-b`) | `07` Biblioteca Técnica (`TechnicalLibraryPage.tsx`, `TechnicalReferenceDialog.tsx`, `studio-structure/i18n.ts` só `library.*`) | 1) Evolução visual arquitectónica nas fichas técnicas (amostras/diagramas SVG inline limpos, zero dependências externas, zero `<input type="file">`); 2) Hierarquia editorial clara por categoria (`Matéria & Acabamento`, `Sistema Construtivo`, `Estudo Técnico & Clima`); 3) Preservação de focus trap/`inert`/`Escape`, `QuotaExceededError` → `role="alert"`, Pesquisa Global `?ref=` e URL sync (`?dept=`, `?project=`). | Inspecção de código + medição visual `1440`/`768`/`375` + `studioStructureExperience.test.tsx` + `test:e2e`. |
| **`R-10`** (`@agent-c`) | `08` Publicações (`PublicationsPage.tsx`) · `09` Actividade (`ActivityPage.tsx`) · `10` Relatórios (`ReportsPage.tsx`) | 1) `08`: `Nota editorial opcional` recolhida por cartão sob botão expansível (`aria-expanded`), reduzindo altura vertical face à baseline (`2457px`/`2758px`/`3819px`); 2) `09`: link `Fila editorial` restrito **estritamente** a eventos `domain === 'publication'` (baseline actual = `26` links); agrupamento temporal com contagem por data; 3) `10`: KPI 5 alinhado a `0px` de desvio face aos irmãos (baseline actual = `+15px` em `1440` e `375`), distinção clara `Activos` vs `Concluídos` sem alterar `reportsSelector.ts`, link de *Síntese por Base* corrigido para `/workspace/projects` (baseline actual = `/workspace/tasks`), exportação JSON (`mode: "local-demo"` + `URL.revokeObjectURL`) e `ADM`/`RHU` a `0` intactos. | Medição DOM (`kpiDdTopOffsets`, `editorialQueueLinksCount`, `studioBaseSectionHref`) + `editorialControlExperience.test.tsx` + `test:e2e`. |
| **`R-11`** (`@agent-a`) | `11` Definições (`WorkspaceSettingsPage.tsx`, `src/locales/{pt,en}.ts`) | 1) H1 sem ponto final em PT e EN (baseline actual `h1EndsWithDot: true`); 2) Checkbox isolado substituído por `role="switch"` + `aria-checked` ≥ `44px` (`checkboxCount: 0`, `switchCount >= 1`); 3) Redundância de idioma reduzida face ao cabeçalho; 4) Chaves `oa_workspace_*_v1` recolhidas em `<details>` («Diagnóstico técnico local», `detailsCount >= 1`) separado da zona destrutiva `Repor dados demo`; 5) `resetAllDemoData()` e seletores E2E intactos. | Medição DOM + `workspaceShell.test.tsx` + `integrationPreview.test.tsx` + `test:e2e`. |

---

## 2. Métricas Reais da Baseline (`dab34e903a692575a1f9d571dd880fbe45947349`)

Recolhidas em Chromium real (`vite preview --port 4174`, `0` `pageErrors`) para `DIR-01` (`PT` em `1440×900`, `768×1024`, `375×812` e `EN` em `1440×900`), mais verificação cruzada dos perfis `ARQ-02` e `COM-05` (`7/7` rotas limpas cada):

| Prancha / Rota | `1440×900` (`scrollHeight` · `overflowX`) | `768×1024` (`scrollHeight` · `overflowX`) | `375×812` (`scrollHeight` · `overflowX`) | `EN` H1 (`1440×900`) | Indicadores Quantitativos da Baseline (Defeitos a Corrigir) |
| --- | --- | --- | --- | --- | --- |
| `05` `/workspace/departments` | `962px` · `false` | `1688px` · `false` | `2054px` · `false` | `Departments` | Alvo `R-09`: clipping KPI `COLABORADORES` + 9 linhas antes do detalhe em `768px`. |
| `06` `/workspace/team` | `1130px` · `false` | `1773px` · `false` | `2334px` · `false` | `Studio Team` | Alvo `R-09`: quebra de palavra em `CORREIO DEMO`. |
| `07` `/workspace/library` | `2508px` · `false` | `4269px` · `false` | `5902px` · `false` | `Technical Library` | `9` fichas textuais sem suporte visual arquitectónico SVG (`R-14`). |
| `08` `/workspace/publications` | `2457px` · `false` | `2758px` · `false` | `3819px` · `false` | `Editorial Queue & Preview` | Alvo `R-10`: altura inflacionada por notas editoriais expandidas em cada cartão. |
| `09` `/workspace/activity` | `3469px` · `false` | `5216px` · `false` | `7458px` · `false` | `Studio Activity Timeline` | **`editorialQueueLinksCount = 26`** (link `Fila editorial` aparece em eventos fora do domínio `publication`). |
| `10` `/workspace/reports` | `1486px` · `false` | `1997px` · `false` | `2741px` · `false` | `Operational Reports & Summary` | **`studioBaseSectionHref = "/workspace/tasks"`**; **KPI 5 desalinhado `+15px`** (`1440`: `[388,388,388,388,403,388]`; `375`: `[531,531,628,628,740,725]`). |
| `11` `/workspace/settings` | `1356px` · `false` | `1543px` · `false` | `2291px` · `false` | `Local configuration for the demonstrative environment.` | **`h1EndsWithDot = true`** (PT e EN); **`checkboxCount = 1`**, **`switchCount = 0`**, **`detailsCount = 0`**. |

- **Perfis verificados na baseline (`PT`, `1440×900`, pranchas `05`–`11`):** `DIR-01` (`7/7` OK), `ARQ-02` (`7/7` OK), `COM-05` (`7/7` OK) · `0` erros de consola/runtime.
- **Bundle baseline (`dab34e9`):** `index-CqAyviDB.js` = `78.48 kB` raw (`25.34 kB` gzip); `0 B` de `vendor-three`/`vendor-r3f`/`ModelViewerStage`/`vendor-motion` em `dist/index.html`.

---

## 3. Cenários de Regressão Dirigidos e Riscos de Integração (`A + B + C`)

### 3.1 Riscos de Integração Entre Equipas

1. **Fronteira `studio-structure` (`@agent-a` vs `@agent-b`):**
   - `@agent-a` altera `DepartmentsPage.tsx`, `TeamPage.tsx` (e opcionalmente `departmentsTeamCopy.ts`) enquanto `@agent-b` altera `TechnicalLibraryPage.tsx`, `TechnicalReferenceDialog.tsx` e `src/features/studio-structure/i18n.ts` (apenas `library.*`).
   - **Verificação na Etapa 2:** confirmar `0` conflitos de merge, `0` alterações de `@agent-b` em `departments.*`/`team.*` e `0` alterações de `@agent-a` em `studio-structure/i18n.ts` ou `TechnicalLibraryPage.tsx`.
2. **Testes partilhados (`studioStructureExperience.test.tsx`):**
   - Tanto `@agent-a` quanto `@agent-b` podem adicionar asserções em `studioStructureExperience.test.tsx`; na integração final confirmar que nenhuma asserção de `Departments`/`Team` ou `TechnicalLibrary` foi sobrescrita.
3. **Selectores E2E (`scripts/e2e-verify-entry.mjs`) & Reposição (`WorkspaceSettingsPage.tsx`):**
   - Alteração de H1, substituição de checkbox por `role="switch"` e recolha de chaves técnicas em `<details>` não podem quebrar seletores do E2E nem `resetAllDemoData()` (limpeza integral das 5 chaves `oa_workspace_*_v1`).
4. **Orçamento de Bundle (`R-14`):**
   - Novos componentes visuais SVG da Biblioteca Técnica devem permanecer exclusivamente no lazy chunk `TechnicalLibraryPage-*.js`, mantendo **`0 B`** adicionados ao `index-*.js` e **`0 B`** de `vendor-three`/`vendor-r3f`/`vendor-motion` em `dist/index.html`.

### 3.2 Bateria Planeada para a Etapa 2 (Após Merge `A + B + C`)

1. **Gates oficiais completos:** `npm run lint`, `npm run build` (+ auditoria `dist/index.html`), `npm run test` (100% PASS), `npm audit --omit=dev --audit-level=high` (`0`), `npm run test:e2e` (`11/11` rotas).
2. **Comparação quantitativa ANTES (`dab34e9`) vs DEPOIS (integrado):** reexecutar o script de medição nas pranchas `05`–`11` (`1440×900`, `768×1024`, `375×812`, `PT`/`EN`, `6/6` perfis demo) confirmando:
   - `09`: `editorialQueueLinksCount` reduzido estritamente aos eventos `domain === 'publication'`;
   - `10`: `kpiDdTopOffsets` perfeitamente alinhados (`0px` desvio no KPI 5) e `studioBaseSectionHref === "/workspace/projects"`;
   - `11`: `h1EndsWithDot === false`, `checkboxCount === 0`, `switchCount >= 1`, `detailsCount >= 1`;
   - `08`: redução de altura vertical com notas recolhidas + `aria-expanded` funcional;
   - `05`/`06`/`07`: zero clipping, zero quebra de palavra em email, acesso rápido em `768px`, previews SVG limpos e `0` `<input type="file">`;
   - Teclado/foco (`Tab`/`Escape`/`role="switch"`/`details`), filtros + URL sync em montagem e reset completo de demonstração.
