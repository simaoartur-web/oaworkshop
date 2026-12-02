# Relatório de Auditoria de Performance & Bundles — `08-6-1-PERF-01` (Fase 08.6.1)

## 1. Identificação do Contrato
- **Task Contract:** `08-6-1-PERF-01` (Etapas 1 & 2)
- **Fase / Sub-fase:** Fase 08.6.1 — Remediação de Dependência Transitiva (`cross-spawn@7.1.2`)
- **Agente:** `@agent-c` (Performance & Architecture Auditor — `read-only` em `src/**`, `package.json`, `package-lock.json`, `.github/**`)
- **Modelo / Classe:** `Gemini 4 Neon (Medium)` · `T1`
- **Worktree / Branch:** `D:/projects/O+A Architecture and Planners/Main/oaworkspace-f0861-perf-c` · `codex/f0861-perf-agent-c`
- **Baseline (`Antes`):** `64306e055ecec609195e6ddec0a54d4cecddcb7e`
- **Candidato Auditado (`Depois`):** `99071601c8354840e068c3ab7f3ced7bfc5905c5` (`codex/f0861-dependency-security-agent-a`)
- **Veredicto Global:** **`PASS`** (zero regressão de bundle, hashes 100% idênticos byte-a-byte, `0 B` de 3D/Motion no entrypoint, `0` referências a `cross-spawn` no bundle cliente)

---

## 2. Comparação de Bundles — Antes (`64306e0`) vs Depois (`9907160`)

Ambas as compilações foram executadas de forma independente com `npm ci` + `npm run build` (`tsc -b && vite build`, `2824` módulos transformados):

| Chunk / Asset | Antes `64306e0` (Raw) | Antes `64306e0` (Gzip) | Depois `9907160` (Raw) | Depois `9907160` (Gzip) | Delta (Raw / Gzip) | Hash Vite |
|---|---:|---:|---:|---:|---:|---|
| `dist/index.html` | `1.74 kB` | `0.67 kB` | `1.74 kB` | `0.67 kB` | `0.00 kB` / `0.00 kB` | Idêntico |
| `dist/assets/index-*.js` | `79.60 kB` | `25.72 kB` | `79.60 kB` | `25.72 kB` | `0.00 kB` / `0.00 kB` | `CkoMvL8W` (idêntico) |
| `dist/assets/index-*.css` | `73.20 kB` | `12.51 kB` | `73.20 kB` | `12.51 kB` | `0.00 kB` / `0.00 kB` | `DrGlr1ny` (idêntico) |
| `dist/assets/WorkspaceShell-*.js` | `51.80 kB` | `14.15 kB` | `51.80 kB` | `14.15 kB` | `0.00 kB` / `0.00 kB` | `Ct-5jGRs` (idêntico) |
| `dist/assets/ProjectModelEnginePage-*.js` | `98.16 kB` | `23.67 kB` | `98.16 kB` | `23.67 kB` | `0.00 kB` / `0.00 kB` | `BdGfvlqD` (idêntico) |
| `dist/assets/ModelViewerStage-*.js` | `8.88 kB` | `3.35 kB` | `8.88 kB` | `3.35 kB` | `0.00 kB` / `0.00 kB` | `fFYWHrrg` (idêntico) |
| `dist/assets/vendor-motion-*.js` | `122.74 kB` | `40.12 kB` | `122.74 kB` | `40.12 kB` | `0.00 kB` / `0.00 kB` | `ezKDFZLS` (idêntico) |
| `dist/assets/vendor-r3f-*.js` | `192.65 kB` | `60.66 kB` | `192.65 kB` | `60.66 kB` | `0.00 kB` / `0.00 kB` | `DFAmaKRO` (idêntico) |
| `dist/assets/vendor-three-*.js` | `798.92 kB` | `206.13 kB` | `798.92 kB` | `206.13 kB` | `0.00 kB` / `0.00 kB` | `C7nzwtxH` (idêntico) |

---

## 3. Isolamento do Entrypoint (`dist/index.html`) e Preload Inicial

Inspecção directa de `dist/index.html` gerado sobre `9907160`:
- Scripts / preloads carregados no entrypoint: apenas `index-CkoMvL8W.js`, `vendor-react-Bhi6XC7t.js`, `vendor-icons-DXH9TOi_.js`, `vendor-router-DtzEAF4P.js` e `index-DrGlr1ny.css`.
- Verificação explícita de chunks pesados em `dist/index.html`:
  - `vendor-three`: **`False`** (`0 B`) — **PASS**
  - `vendor-r3f`: **`False`** (`0 B`) — **PASS**
  - `ModelViewerStage`: **`False`** (`0 B`) — **PASS**
  - `vendor-motion`: **`False`** (`0 B`) — **PASS**
- Lazy-loading 3D e divisão de chunks (`manualChunks`) mantêm-se 100% intactos.

---

## 4. Impacto Transitivo de `cross-spawn@7.1.2`

- **Resolução de dependências (`npm ls cross-spawn --all` sobre `9907160`):**
  ```text
  oa-workspace@0.1.0
  +-- @react-three/drei@10.7.9
  | `-- cross-env@7.0.3
  |   `-- cross-spawn@7.1.2 deduped
  `-- eslint@9.39.5
    `-- cross-spawn@7.1.2
  ```
- **Ausência no bundle cliente (`Select-String -Path "dist\assets\*.js" -Pattern "cross-spawn"`):** **`0` ocorrências** — `cross-spawn` é uma dependência exclusivamente Node/CLI (`cross-env` / `eslint`) e nunca entra no grafo de módulos do browser nem altera os chunks gerados pelo Vite.

---

## 5. Matriz de Verificações Executadas

| Verificação | Estado | Evidência |
|---|---|---|
| `npm ci` limpo sobre `64306e0` (Etapa 1) | **PASS** | `354` pacotes instalados (`51s`, `exit 0`) |
| `npm run build` sobre `64306e0` (Etapa 1) | **PASS** | `2824` módulos (`21.59s`, `exit 0`) |
| `npm ci` limpo sobre `9907160` (Etapa 2) | **PASS** | `354` pacotes instalados (`50s`, `exit 0`) |
| `npm ls cross-spawn --all` sobre `9907160` | **PASS** | Ambas as cadeias resolvidas em `cross-spawn@7.1.2` |
| `npm run build` sobre `9907160` (Etapa 2) | **PASS** | `2824` módulos (`39.61s`, `exit 0`), deltas `0.00 kB` / hashes idênticos |
| Isolamento `dist/index.html` (`0 B` 3D/Motion) | **PASS** | `vendor-three`/`vendor-r3f`/`ModelViewerStage`/`vendor-motion` = `False` |
| Verificação `cross-spawn` em `dist/assets/*.js` | **PASS** | `0` ocorrências (não empacotado no cliente) |
| Benchmarks Playwright runtime em browser | **NOT EXECUTED** | Fora do âmbito desta auditoria estática de bundles/grafo (`08-6-1-PERF-01`); hashes de produção idênticos byte-a-byte à baseline `64306e0` |

---

## 6. Fronteiras e Alterações
- **Único ficheiro criado:** `docs/agent-reports/phase-08/08-6-1-PERF-01-agent-c.md`.
- **Intocados (`read-only`):** `src/**`, `package.json`, `package-lock.json`, `.github/**`, `PROJECT_MAP.md`, `main`, `oaworkshop`.
