# Relatório Técnico — `08-6-ONBOARDING-01` (`@agent-a` · Fase 08.6 — `R-15` Onboarding & Preferências)

- **Missão / Contrato:** `08-6-ONBOARDING-01` (Plano `plans/021-phase-08-product-refinement-and-user-experience.md`, requisito `R-15`)
- **Agente:** `@agent-a` *(excepção limitada autorizada apenas na Fase 08.6)*
- **Governança de Modelo (v1.1):** Classe `T2` · Modelo `Gemini 4 Neon (Medium)` *(fallback Tier 3 autorizado; zero Argon / Extra High)*
- **Branch / Worktree:** `codex/f086-onboarding-agent-a` (`D:/projects/O+A Architecture and Planners/Main/oaworkspace-f086-onboarding-a`)
- **Baseline Canónica / Arranque:** `b94e9ed310adf0004fb73c433e92f22a1ec3abea` (`codex/f02-integration-preview`)
- **Duração Observável:** ~15 min (`11:12` → `11:27`, incluindo `npm ci` em worktree limpo, implementação integral, correcção ESLint `react-hooks/set-state-in-effect` e Quality Gate completo)
- **Estado:** `PASSED`

---

## 1. Resumo da Entrega

### Onboarding Interactivo Opcional Nativo O+A (zero bibliotecas externas)
1. **`src/features/onboarding/onboardingState.ts` *(novo)*:**
   - Persistência local em `localStorage` sob a chave `oa_workspace_onboarding_v1` com contrato `{ status: 'pending' | 'completed' | 'dismissed', updatedAt: string }`.
   - Eventos leves (`oa:onboarding-updated`, `oa:onboarding-open-request`) para sincronização reactiva entre `WorkspaceShell`, `WorkspaceSettingsPage`, `WorkspaceSessionContext` e cross-tab (`storage`).
2. **`src/features/onboarding/onboardingCopy.ts` *(novo)*:**
   - Dicionário bilingue 100% **PT/EN** com dicas contextuais por perfil demonstrativo (`director`, `project_manager`, `architect`, `department_lead`, `communications`, `staff`) e os 4 passos canónicos:
     - **01/04:** Organização das 11 pranchas do atelier (adaptado ao perfil activo e base via `formatStudioBaseLabel`);
     - **02/04:** Pesquisa Global (`Ctrl+K` / `⌘K`) e atalhos essenciais;
     - **03/04:** Fluxos operacionais principais (`Studio Desk` ↔ `Projectos`/3D ↔ `Tarefas`/`Calendário`);
     - **04/04:** Biblioteca Técnica, Publicações (privado por omissão), Actividade e Relatórios.
3. **`src/features/onboarding/OnboardingBanner.tsx` *(novo)*:**
   - Faixa editorial discreta e **não-bloqueante** (`data-testid="workspace-onboarding-banner"`) exibida no `WorkspaceShell` em primeira visita (`status === 'pending'`), com acções `Iniciar guia (4 passos)` / `Start guide (4 steps)` e `Ignorar` / `Dismiss` (alvos ≥ `44px`, wrapping responsivo `375/768/1440px`, sem modal automático nem interferência com `scripts/e2e-verify-entry.mjs`).
4. **`src/features/onboarding/OnboardingGuideDialog.tsx` *(novo)*:**
   - Diálogo interactivo de 4 passos 100% conforme `ADR-008`: `createPortal(..., document.body)`, `useDialogFocusTrap`, neutralização `inert`/`aria-hidden` de fundo, `Escape`, restauro de foco, `prefers-reduced-motion`, barra de progresso 4 segmentos e controlos `Anterior`, `Seguinte`, `Concluir` e `Ignorar` (todos `min-h-[44px]`).

### Integração com Shell, Definições e Reset Global
5. **`src/features/workspace-shell/WorkspaceShell.tsx`:** integra `OnboardingBanner` e `OnboardingGuideDialog`, sincronização de eventos e anúncios `aria-live="polite"`.
6. **`src/features/workspace/WorkspaceSettingsPage.tsx` + `src/locales/{pt,en}.ts`:**
   - Novo controlo `Reativar guia introdutório` / `Restart studio guide` (`min-h-[44px]`) com indicador de estado (`Pendente`/`Concluído`/`Ignorado` · `Pending`/`Completed`/`Dismissed`) que repõe `oa_workspace_onboarding_v1` e abre o diálogo de imediato;
   - Chave `oa_workspace_onboarding_v1` incluída no bloco colapsável `<details>` de diagnóstico técnico local.
7. **`src/app/WorkspaceSessionContext.tsx`:** limpeza de `'oa_workspace_onboarding_v1'` por chave literal em `AUXILIARY_DEMO_STORAGE_KEYS` + disparo de `oa:onboarding-updated` em `resetAllDemoData()` (zero imports estáticos pesados no entry).

---

## 2. Ficheiros Criados / Alterados (Propriedade Exclusiva Respeitada)

- `src/features/onboarding/onboardingState.ts` *(novo)*
- `src/features/onboarding/onboardingCopy.ts` *(novo)*
- `src/features/onboarding/OnboardingBanner.tsx` *(novo)*
- `src/features/onboarding/OnboardingGuideDialog.tsx` *(novo)*
- `src/features/workspace-shell/WorkspaceShell.tsx`
- `src/features/workspace/WorkspaceSettingsPage.tsx`
- `src/app/WorkspaceSessionContext.tsx`
- `src/locales/pt.ts`
- `src/locales/en.ts`
- `src/test/onboardingExperience.test.tsx` *(novo)*
- `docs/agent-reports/phase-08/08-6-ONBOARDING-01-agent-a.md` *(novo)*

**Fronteiras estritas confirmadas:** `NotificationsPopover.tsx`, `src/features/operations/**`, `src/features/studio-structure/**`, `src/features/editorial-control/**`, `src/features/model-viewer/**`, `src/features/model-engine/**`, `src/design-system/tokens.css`, `PROJECT_MAP.md`, `package.json`, `scripts/e2e-verify-entry.mjs`, `main` e `oaworkshop` permaneceram 100% intocados.

---

## 3. Verificações e Quality Gate

| Verificação | Comando | Resultado |
|---|---|---|
| Lint | `npm run lint` | **PASS** (`0` erros, `0` avisos) |
| Typecheck + Build | `npm run build` (`tsc -b && vite build`) | **PASS** (`27.59s`, `2824` módulos, `dist/index.html` = `1.74 kB`, `index-BP9jdvLu.js` = `79.60 kB` raw / `25.72 kB` gzip) |
| Isolamento Entry Bundle | `Select-String dist\index.html` (`vendor-three\|vendor-r3f\|vendor-motion`) | **PASS** (`0` correspondências / `0 B`) |
| Suite Vitest | `npm run test` (`vitest run`) | **PASS** — `23/23` ficheiros, `162/162` testes em `88.48s` (`3/3` novos em `onboardingExperience.test.tsx`) |

---

## 4. Riscos Restantes

- Nenhum bloqueador identificado. Pronto para integração em `codex/f086-integration-candidate` e validação final transversal (`08-6-QA-FINAL-01`).
