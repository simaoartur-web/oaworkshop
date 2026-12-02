# Relatório de Compatibilidade 3D, WebGL e Upload — `08-6-1-COMPAT-01`

- **Agente:** `@agent-b` (Frontend & UX Engineer — Validação de Compatibilidade `read-only`)
- **Classe / Modelo:** `T1` · `Gemini 4 Neon (Medium)` (Model Governance v1.1)
- **Fase:** Fase 08.6.1 — Remediação transitiva `cross-spawn@7.1.2`
- **SHA Auditado:** `99071601c8354840e068c3ab7f3ced7bfc5905c5` (`package-lock.json` atualizado por `@agent-a`; `package.json`, `src/**` e `.github/**` intocados)
- **Worktree & Branch:** `D:/projects/O+A Architecture and Planners/Main/oaworkspace-f0861-compat-b` · `codex/f0861-compat-agent-b`
- **Parecer Final:** **PASSED** (`0` P0 · `0` P1 · `0` P2 de compatibilidade 3D/WebGL/Upload)

---

## 1. Instalação Limpa e Grafo de Dependências 3D (`PASS`)

- **`npm ci`:** **PASS** (`exit 0`, `354` pacotes instalados em `39s`).
- **`npm ls @react-three/drei @react-three/fiber three cross-spawn`:** **PASS** (`exit 0`):
  - `@react-three/drei@10.7.9` → `cross-env@7.0.3` → `cross-spawn@7.1.2 deduped`
  - `@react-three/fiber@9.8.2` → `three@0.187.0 deduped`
  - `three@0.187.0`
  - `eslint@9.39.5` → `cross-spawn@7.1.2`
- Confirmado que a atualização transitiva de `cross-spawn` (`7.0.6` → `7.1.2`) não alterou as versões resolvidas de `three`, `@react-three/fiber`, `@react-three/drei`, `three-stdlib` ou `camera-controls`.

---

## 2. Matriz de Verificação de Compatibilidade 3D, WebGL, Uploads e `ADR-010`

| Verificação | Comando / Evidência | Estado | Detalhe |
| :--- | :--- | :---: | :--- |
| Build de produção & lazy-loading 3D | `npm run build` + inspecção `dist/index.html` | **PASS** | `2 824` módulos (`41.90s`); `dist/index.html` contém **`0 B`** de `vendor-three` (`798.92 kB`), `vendor-r3f` (`192.65 kB`), `ModelViewerStage` (`8.88 kB`) e `vendor-motion` (`122.74 kB`) nos preloads iniciais |
| Visualizador WebGL / `GLTFLoader` / GPU dispose | `src/test/modelViewer.test.tsx` (`10/10`) | **PASS** | Carregamento `.glb`, telemetria e unidades, presets de câmara, zoom, grelha/eixos/wireframe, importação temporária em memória, rejeição `.skp`/corrupto/oversize, fallback sem WebGL, PT/EN, swap sem desmontar stage |
| Motor 3D (`/workspace/projects/:id/model`), `ADR-010` e `R-13` | `src/test/modelEngine.test.tsx` (`8/8`) | **PASS** | Validação `.glb`/`.gltf`/`.skp`, limite `50 MB`, protecção `404`/arquivado/privado, `6/6` perfis + PT/EN, recuperação WebGL, modo imersivo com `Escape`, painéis recolhíveis e controlos flutuantes |
| Segurança de upload 3D (`P0.1`–`P0.4`, `P1.5`) | `src/test/modelEngineSecurity.test.tsx` (`5/5`) | **PASS** | Ficheiros `.glb`/`.gltf` rejeitados nunca chegam ao loader 3D; limite `50 MB` e integridade de cabeçalho preservados |
| Biblioteca de Projetos, Dossiê → `/model` & `ObjectURL` | `src/test/projectLibrary.test.tsx` (`10/10`) + `projectLibraryConsistency.test.tsx` (`8/8`) + `projectLibrarySecurity.test.tsx` (`4/4`) | **PASS** | Fluxo Galeria → Criação → Dossiê → `/model`; revogação determinística de `ObjectURL` em `signOut()` e `resetAllDemoData()`; `QuotaExceededError` → `[role="alert"]` |
| Lazy-loading de rotas & Error Boundary | `src/test/loadingPerformance.test.tsx` (`9/9`) | **PASS** | Preservação de `WorkspaceShell` em transições lazy e recuperação em `RouteChunkErrorBoundary` |
| Biblioteca Técnica (metadados apenas, `0` uploads binários) | `src/test/technicalLibraryExperience.test.tsx` (`6/6`) | **PASS** | Catálogo editorial `MAT`/`SYS`/`EST`, vista compacta, ficha contextual e `0` `<input type="file">` |
| E2E Chromium multi-viewport (`1440`/`768`/`375`) | `OA_E2E_PORT=4197 npm run test:e2e` | **PASS** | `exit 0` (`E2E Verification PASSED cleanly`): `11/11` rotas (incluindo `/workspace/projects/:id/model`), `0px` horizontal overflow em `1440×900`, `768×1024` e `375×812`, `0` erros de consola/runtime *(nota: primeira tentativa registou erro transitório de DNS `net::ERR_NAME_NOT_RESOLVED` em `fonts.googleapis.com`; re-execução imediata confirmou `0` erros e `exit 0`)* |
| Testes unitários fora do subconjunto 3D/projetos | Restantes suites Vitest | **NOT EXECUTED** | Fora do âmbito dirigido desta missão (`8/8` suites relevantes, `60/60` testes executados em `38.28s`, `100%` PASS) |

---

## 3. Conclusão e Fronteiras

- **Compatibilidade 100% preservada:** A atualização transitiva `cross-spawn@7.1.2` sob `@react-three/drei@10.7.9` → `cross-env@7.0.3` **não introduziu qualquer regressão** no visualizador 3D, WebGL, renderização `.glb`/`.gltf`, rejeição explícita `.skp`, limite `50 MB`, revogação de `ObjectURL`, barra flutuante/modo imersivo, responsividade (`375`/`768`/`1440`) ou isolamento lazy (`ADR-010`).
- **Fronteiras respeitadas:** `src/**`, `package.json`, `package-lock.json`, `scripts/**` e `.github/**` mantidos 100% intocados; apenas este relatório foi criado e publicado.
