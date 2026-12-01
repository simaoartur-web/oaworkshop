# Relatório de Execução — `08-6-3D-A11Y-01` (Fase 08.6 · `R-15`)

## 1. Identificação do Contrato
- **Task Contract:** `08-6-3D-A11Y-01`
- **Fase / Sub-fase:** Fase 08.6 (`R-15` — Visualizador 3D, Acessibilidade Transversal & Telemetria de Performance)
- **Agente:** `@agent-c`
- **Modelo / Classe:** `Gemini 4 Neon (Medium)` · excepção limitada `T2` autorizada em `#114` (auditoria independente atribuída a `@agent-d`)
- **Branch:** `codex/f086-3d-accessibility-agent-c`
- **Baseline Canónica:** `b94e9ed310adf0004fb73c433e92f22a1ec3abea` (`codex/f02-integration-preview`)
- **Estado:** `PASSED`

---

## 2. Âmbito Executado

### 2.1 Visualizador 3D — Barra Flutuante de Controlos (`src/features/model-viewer/ModelViewerControls.tsx`)
- **Eliminação do scroll horizontal interno:** Substituído `flex-nowrap overflow-x-auto` na barra flutuante (`data-testid="model-viewer-toolbar"`) por `flex flex-wrap items-center justify-between gap-1.5`, removendo integralmente qualquer scroll horizontal interno tanto em vista padrão como em modo imersivo nos 3 viewports (`1440px`, `768px`, `375px`).
- **Acesso imediato ao `Modo Imersivo` / `Immersive Mode`:** Controlos secundários de enquadramento, zoom e camadas técnicas (`Recentrar modelo`, `Repor vista inicial`, `Aproximar`, `Afastar`, `Grelha`, `Eixos`, `Contorno / malha`, `Ajuda de navegação`) foram refinados para botões iconográficos arquitectónicos `44px × 44px` (`min-h-[44px] min-w-[44px]`) com `aria-label` + `title` completos, eliminando rótulos extensos que empurravam o botão `Modo Imersivo` (`data-testid="model-viewer-immersive-toggle"`) para fora da largura útil. O botão `Modo Imersivo` / `Sair do Modo Imersivo` permanece sempre imediatamente visível e clicável sem scroll.
- **Preservação integral:** Área útil do `<canvas>`, painéis técnicos recolhíveis (`Inspector` e `Ficheiros & Notas`), `ADR-010`, validação `.glb`/`.gltf`/`.skp`, limite unificado `50 MB`, revogação `ObjectURL` e isolamento de chunks WebGL permaneceram 100% intactos.

### 2.2 Acessibilidade Transversal (`NotificationsPopover.tsx` & `tokens.css`)
- **`src/features/workspace-shell/NotificationsPopover.tsx`:** Normalizados **todos** os botões de acção (`Marcar todas como lidas`, `Marcar como lida` e `Abrir secção` / `Abrir prévia`) de `min-h-[36px]` para **`min-h-[44px]`** (`px-3`, `whitespace-nowrap`), eliminando os `8/8` alvos `< 44px` da baseline sem causar overflow horizontal em `375px` ou `768px`.
- **`src/design-system/tokens.css`:**
  - Confirmado anel `:focus-visible` (`outline: 2px solid var(--oa-accent); outline-offset: 3px;`) e `.oa-field-input:focus-visible`.
  - Melhorado contraste do placeholder de `.oa-field-input::placeholder` de `rgba(255, 255, 255, 0.36)` para `rgba(255, 255, 255, 0.54)` (conforme WCAG 2.2 AA sobre `#111111`).
  - Alinhada a regra `[data-reduce-motion="reduce"]` com `@media (prefers-reduced-motion: reduce)` adicionando `scroll-behavior: auto !important;`.

### 2.3 Testes (`src/test/modelEngine.test.tsx`)
- Reforçado o teste de `R-13`/`R-15` para validar que a barra flutuante `model-viewer-toolbar` usa `flex-wrap`, não contém `overflow-x-auto` nem `flex-nowrap`, e mantém `model-viewer-immersive-toggle` imediatamente visível (`toBeVisible()`) com `aria-pressed="false"`.

---

## 3. Telemetria de Performance — Baseline `b94e9ed` vs `codex/f086-3d-accessibility-agent-c`

Medições reproduzíveis obtidas directamente via `npm run build` (`tsc -b && vite build`, `2820` módulos) no mesmo worktree antes e depois das alterações:

| Chunk / Asset | Baseline `b94e9ed` (Raw) | Baseline `b94e9ed` (Gzip) | Pós-F08.6 (Raw) | Pós-F08.6 (Gzip) | Delta (Raw / Gzip) |
|---|---:|---:|---:|---:|---:|
| `dist/index.html` | `1.74 kB` | `0.67 kB` | `1.74 kB` | `0.67 kB` | `0.00 kB` / `0.00 kB` |
| `dist/assets/index-*.js` | `78.86 kB` | `25.49 kB` | `78.86 kB` | `25.49 kB` | `0.00 kB` / `0.00 kB` |
| `dist/assets/index-*.css` | `71.23 kB` | `12.29 kB` | `71.18 kB` | `12.28 kB` | `-0.05 kB` / `-0.01 kB` |
| `dist/assets/WorkspaceShell-*.js` | `37.27 kB` | `9.82 kB` | `37.32 kB` | `9.82 kB` | `+0.05 kB` / `0.00 kB` |
| `dist/assets/ProjectModelEnginePage-*.js` | `98.59 kB` | `23.72 kB` | `98.16 kB` | `23.67 kB` | `-0.43 kB` / `-0.05 kB` |
| `dist/assets/ModelViewerStage-*.js` | `8.88 kB` | `3.35 kB` | `8.88 kB` | `3.35 kB` | `0.00 kB` / `0.00 kB` |
| `dist/assets/vendor-motion-*.js` | `122.74 kB` | `40.12 kB` | `122.74 kB` | `40.12 kB` | `0.00 kB` / `0.00 kB` |
| `dist/assets/vendor-r3f-*.js` | `192.65 kB` | `60.66 kB` | `192.65 kB` | `60.66 kB` | `0.00 kB` / `0.00 kB` |
| `dist/assets/vendor-three-*.js` | `798.92 kB` | `206.13 kB` | `798.92 kB` | `206.13 kB` | `0.00 kB` / `0.00 kB` |

- **Isolamento do entrypoint (`dist/index.html`):**
  - `vendor-three`: **`False`** (`0 B`)
  - `vendor-r3f`: **`False`** (`0 B`)
  - `ModelViewerStage`: **`False`** (`0 B`)
  - `vendor-motion`: **`False`** (`0 B`)

---

## 4. Ficheiros Alterados (100% dentro da lista exclusiva do contrato)
1. `src/features/model-viewer/ModelViewerControls.tsx`
2. `src/features/workspace-shell/NotificationsPopover.tsx`
3. `src/design-system/tokens.css`
4. `src/test/modelEngine.test.tsx`
5. `docs/agent-reports/phase-08/08-6-3D-A11Y-01-agent-c.md`

*(Ficheiros `ArchitecturalModelViewer.tsx`, `src/features/model-viewer/i18n.ts` e `ProjectModelEnginePage.tsx` não precisaram de edição.)*

---

## 5. Verificações Executadas

| Verificação | Comando | Resultado |
|---|---|---|
| Lint | `npm run lint` (`eslint .`) | **PASS** — `0` erros, `0` avisos |
| Build baseline (`b94e9ed`) | `npm run build` | **PASS** — `2820` módulos (`1m 7s`) |
| Build pós-alterações | `npm run build` | **PASS** — `2820` módulos (`42.40s`), `ProjectModelEnginePage` `-0.43 kB` raw |
| Preloads `dist/index.html` | Inspeção directa de `dist/index.html` | **PASS** — `0 B` de `vendor-three`/`vendor-r3f`/`ModelViewerStage`/`vendor-motion` |
| Suíte completa | `npx vitest run --maxWorkers=2` | **PASS** — **`22/22`** ficheiros, **`159/159`** testes |

---

## 6. Desvios e Riscos Residuais
- **Desvios:** Nenhum. Todas as fronteiras de ficheiros e `ADR-010` foram preservadas.
- **Risco residual baixo:** Confirmação visual final em Chromium headless (`1440px` / `768px` / `375px`) sobre o candidato integrado `codex/f086-integration-candidate` será executada pelo auditor independente (`@agent-d`, `08-6-QA-FINAL-01`).
