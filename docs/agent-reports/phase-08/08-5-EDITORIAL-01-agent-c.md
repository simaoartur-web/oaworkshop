# Relatório de Execução — `08-5-EDITORIAL-01` (Fase 08.5 · `R-10`)

## 1. Identificação do Contrato
- **Task Contract:** `08-5-EDITORIAL-01`
- **Fase / Sub-fase:** Fase 08.5 (`R-10` — Publicações, Actividade & Relatórios)
- **Agente:** `@agent-c`
- **Modelo:** `Gemini 4 Neon (Medium)` (excepção de implementação limitada `T2` autorizada em `#97`; auditoria independente atribuída a `@agent-d`)
- **Branch:** `codex/f085-editorial-agent-c`
- **Base:** `dab34e903a692575a1f9d571dd880fbe45947349` (baseline canónica `230bae1c3c7dabd7c39ac305ba9d06ac67808ec9`)
- **Estado:** `PASSED`

---

## 2. Âmbito Executado

### 2.1 Publicações (`src/features/editorial-control/PublicationsPage.tsx`)
- **Colapso da nota editorial opcional:** O campo `Nota editorial opcional (PT/EN)` foi colapsado por cartão por trás de um botão contextual (`+ Adicionar nota editorial` / `Ocultar nota editorial`) com `aria-expanded`, `aria-controls="pub-note-panel-${projId}"`, `data-testid="pub-note-toggle-${projId}"` e alvo táctil mínimo `min-h-[44px]`. Reduz drasticamente a altura vertical de cada cartão na fila editorial.
- **Preservação de rascunho & fecho automático:** Se o utilizador escrever uma nota e colapsar o painel, surge um indicador compacto `Nota preparada` / `Note drafted`; após uma transição editorial bem-sucedida, a nota é limpa e o painel colapsa automaticamente.
- **Higiene editorial & hierarquia:** Substituída a data ISO crua (`timestampIso.slice(0, 10)`) no último registo editorial por `formatEditorialDate(..., language)`; melhorada a distinção tonal dos estados (`private`, `requested`/`approved`, `rejected`/`unpublished`, `published-demo`) e espaçamento compacto dos cartões, preservando integralmente `PublicationPreviewDialog`, tratamento de `QuotaExceededError` em `[role="alert"]`, `FilterBar` e sincronização de URL (`?status=`, `?dept=`, `?project=`).

### 2.2 Actividade (`src/features/editorial-control/ActivityPage.tsx`)
- **Correcção estrita do botão `Fila editorial`:** Corrigida a condição invertida (`event.domain !== 'publication'`) para `event.domain === 'publication'`. O botão `Fila editorial` (`openPublicationsLink`) surge agora **estritamente** em eventos do domínio `publication` e **nunca** em linhas de `project`, `task` ou `technical_library`.
- **Agrupamento temporal melhorado:** Cabeçalhos de grupo por data (`data-testid="activity-date-group-${group.dateIso}"`) apresentam data editorial localizada (`formatEditorialDate`), badge de contagem total de eventos e resumo compacto de contagem por domínio presente nesse dia.
- **Ergonomia:** Alvos tácteis dos links de linha padronizados para `min-h-[44px]`.

### 2.3 Relatórios (`src/features/editorial-control/ReportsPage.tsx`)
- **Alinhamento rigoroso dos 6 cartões KPI (incluindo KPI 5 `Em revisão / pub. demo`):** Todos os 6 cartões em `reports-totals-grid` utilizam `flex flex-col justify-between gap-2 min-h-[104px]` com `items-stretch` na grelha, garantindo alinhamento consistente dos rótulos no topo e dos numerais na base em `1440px`, `768px` e `375px`, independentemente de quebras de linha em KPI 5.
- **Clarificação visual `Activos` vs `Concluídos` (sem alterar `reportsSelector.ts`):** Derivado `completedProjectsCount` directamente de `reportSnapshot.lifecycleBreakdown` e exibido um subtítulo transparente no cartão `Activos` (`data-testid="reports-active-completed-clarification"`, ex.: `X em curso · Y concluído(s)` / `X in progress · Y completed`). Na secção `Portfólio por Estado de Projecto`, a barra de `Concluído` usa tom neutro distinto (`#8E8E8E`) face aos estados activos em curso (`#A65D4A`) e `Arquivado` (`white/25`).
- **Correcção do link `Síntese por Base`:** Link do cabeçalho corrigido de `/workspace/tasks` (`viewTasksLink`) para `/workspace/projects` (`viewProjectsLink`, `data-testid="reports-studio-base-projects-link"`).
- **Preservação de contratos:** Exportação JSON (`mode: "local-demo"` com `URL.revokeObjectURL`), estilos `@media print` e tabela dos 9 departamentos com `0` honesto em `ADM`/`RHU` intactos.

### 2.4 Internacionalização & Testes (`i18n.ts`, `editorialControlExperience.test.tsx`)
- Adicionadas chaves bilingues PT/EN em paridade estrita em `src/features/editorial-control/i18n.ts` (`addNoteToggle`, `hideNoteToggle`, `noteReadyBadge`, `activeProjectsBreakdown`).
- Actualizado `src/test/editorialControlExperience.test.tsx` para validar:
  1. Nota editorial colapsada por omissão em `/workspace/publications`, expansão via toggle (`aria-expanded`), registo da nota e auto-colapso após transição.
  2. Presença de `Fila editorial` em eventos `publication` e ausência total em eventos `project`, `task` e `technical_library` em `/workspace/activity`.
  3. Link de `Síntese por Base` para `/workspace/projects` e clarificação visual `Activos` vs `Concluídos` em `/workspace/reports`.

---

## 3. Ficheiros Alterados (100% dentro da lista exclusiva do contrato)
1. `src/features/editorial-control/PublicationsPage.tsx`
2. `src/features/editorial-control/ActivityPage.tsx`
3. `src/features/editorial-control/ReportsPage.tsx`
4. `src/features/editorial-control/i18n.ts`
5. `src/test/editorialControlExperience.test.tsx`
6. `docs/agent-reports/phase-08/08-5-EDITORIAL-01-agent-c.md`

---

## 4. Verificações Executadas

| Verificação | Comando | Resultado |
|---|---|---|
| Lint | `npm run lint` (`eslint .`) | **PASS** — `0` erros, `0` avisos |
| Build | `npm run build` (`tsc -b && vite build`) | **PASS** — `2816` módulos, `37.52s` |
| Isolamento `dist/index.html` | Verificação de `vendor-three`, `vendor-r3f`, `ModelViewerStage`, `vendor-motion` | **PASS** — `False` para todos (`0 B` no entrypoint) |
| Testes alvo | `npx vitest run src/test/editorialControlExperience.test.tsx` | **PASS** — `1/1` ficheiro, `5/5` testes |
| Suíte completa | `npx vitest run --maxWorkers=2` | **PASS** — `21/21` ficheiros, `151/151` testes |

---

## 5. Desvios e Riscos Residuais
- **Desvios:** Nenhum. `src/data/reportsSelector.ts` e todos os ficheiros fora da lista exclusiva permaneceram intocados.
- **Risco residual baixo:** Verificação visual em browser headless (`1440px` / `768px` / `375px`) fica a cargo do auditor independente (`@agent-d`, `08-5-QA-01`) sobre o código integrado.
