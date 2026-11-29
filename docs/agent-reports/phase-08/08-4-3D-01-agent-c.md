# Relatório de Entrega — `08-4-3D-01` (`@agent-c`)

- **Identificador da tarefa:** `08-4-3D-01` (`T2`, Fase 08.4 · Equipa 2: Motor 3D & Experiência Imersiva — `R-13`)
- **Agente:** `@agent-c`
- **Modelo efectivamente utilizado:** `Gemini 4 Neon (Medium)` (Tier 3 sob Model Governance v1.1)
- **Branch de trabalho:** `codex/f084-3d-agent-c`
- **Commit base:** `1a6008c6e57d3865b7d5c857c4ef1c22b059d338`
- **Aprovação:** `APROVADO: plans/021-phase-08-product-refinement-and-user-experience.md` (+ extensão autorizada em `#90` para `src/features/model-viewer/**` e `src/test/modelViewer*.test.tsx`, zero sobreposição com `@agent-b`)
- **Estado:** `PASSED`

---

## 1. Objectivo e Âmbito

Transformar a rota `/workspace/projects/:id/model` (`R-13`) num palco espacial arquitectónico onde o modelo 3D é protagonista em `1440px`, `768px` e `375px`:

1. **Maximização da área útil do `<canvas>` & Modo Imersivo:** Corrigir o `<canvas>` encolhido em `768px` (`262.7×338.7px` dentro de `608.7×420px`) para preenchimento integral (`100% × 100%`) do palco, elevar a altura padrão do palco (`420px` / `520px` / `600px` / `640px`), e implementar **Modo Imersivo** (`Modo Imersivo` / `Immersive Mode` + tecla `Escape` para sair) ocultando painéis auxiliares e expandindo o `<canvas>` para `calc(100dvh - 132px)`.
2. **Controlos flutuantes compactos & Painéis técnicos recolhíveis:** Substituir a barra empilhada (`518px` em `375px`, `272px` em `768px`) por uma barra flutuante compacta de linha única (`58px`, alvos ≥ `44px`, contraste AA em `#0A0A0A/95`, raio `0px` O+A) ancorada sobre o palco; tornar o **Inspector** (`ModelInformationPanel`) e **Ficheiros & Notas** (secção tripartida A/B/C) recolhíveis via `aria-expanded` (expandidos por omissão em desktop ≥ `1024px`, recolhidos por omissão em tablet/mobile `< 1024px`).
3. **Eliminação de navegação redundante & Higiene PT/EN:** Remover os botões duplicados de retorno (`Voltar ao dossier` / `Catálogo de projectos`) dentro do visualizador embutido mantendo um único `<Link>` `Voltar ao Dossier` no cabeçalho compacto, e localizar `studioBase` via `formatStudioBaseLabel` (`Milão` → `Milan` em EN).
4. **Preservação estrita de `ADR-010` e Isolamento de Bundle:** Manter intactas a distinção tripartida (`document-reference` `.skp`, `demo-asset`, `session-file`), allowlist MIME/extensões, validação de cabeçalho GLB, limite `50 MB`, ciclo efémero `ObjectURL`, seletores E2E e **`0 B`** de `vendor-three`/`vendor-r3f`/`ModelViewerStage`/`vendor-motion` em `dist/index.html`.

---

## 2. Ficheiros Modificados (Estritamente Dentro da Propriedade Exclusiva)

- `src/features/model-viewer/contracts.ts` — adicionadas props opcionais `immersive`, `onToggleImmersive` e `embeddedInEngine`.
- `src/features/model-viewer/i18n.ts` — adicionadas chaves bilingues PT/EN (`enterImmersive`, `exitImmersive`, `toggleInspector`, `showInspector`, `hideInspector`, rótulos curtos `ISO`/`SUP|TOP`/`FRT`/`LAT|SIDE`) mantendo paridade de chaves 100%.
- `src/features/model-viewer/ModelViewerStage.tsx` — preenchimento integral `absolute inset-0 h-full w-full` no `<Canvas>`, alturas generosas padrão/imersivo, sincronização de resize R3F em `immersive` e watermark posicionada acima da barra flutuante.
- `src/features/model-viewer/ModelViewerControls.tsx` — barra flutuante compacta de linha única (`58px`, `overflow-x-auto`, alvos `≥ 44px`, `aria-label` completos preservados) com toggle integrado de Modo Imersivo e drawer de ajuda.
- `src/features/model-viewer/ArchitecturalModelViewer.tsx` — modo imersivo com saída por `Escape`, Inspector recolhível (`aria-expanded`, `aria-controls`, colapsado por omissão `< 1024px`), modo `embeddedInEngine` sem cabeçalho/links duplicados nem padding triplo, e localização de `studioBase`.
- `src/features/model-engine/i18n.ts` — chaves PT/EN para Modo Imersivo e painel recolhível `Ficheiros & Notas` / `Files & Notes`.
- `src/features/model-engine/modelViewerContract.ts` — propagação tipada de `immersive`, `onToggleImmersive`, `reduceMotion` e `formatStudioBaseLabel`.
- `src/features/model-engine/ModelEngineStageSlot.tsx` — faixa de contrato compacta de 1 linha, palco 3D como protagonista acima da dobra, supressão de `onBackToDossier`/`onBackToProjects` duplicados e propagação de `reduceMotion`.
- `src/features/model-engine/ProjectModelEnginePage.tsx` — cabeçalho compacto com link único `Voltar ao Dossier`, toggle de Modo Imersivo + faixa de saída imersiva, e painel recolhível `Ficheiros & Notas` (`aria-expanded`, recolhido `< 1024px`).
- `src/test/modelEngine.test.tsx` — novo teste cobrindo `R-13` (modo imersivo + `Escape`, Inspector e Ficheiros & Notas recolhíveis com `aria-expanded`, link único de retorno e controlos flutuantes).
- `docs/agent-reports/phase-08/08-4-3D-01-agent-c.md` *(este relatório)*.

---

## 3. Evidências de Geometria Real Medida em Chromium (`vite preview --port 4186`)

| Viewport | Estado | `<canvas>` (`px`) | Contentor Palco (`px`) | Preenchimento | Altura Controlos (`px`) | Inspector / Ficheiros por omissão | Overflow X | Saída `Escape` |
|---|---|---:|---:|---:|---:|:---:|:---:|:---:|
| **`1440×900`** | Padrão | **`707 × 638`** | `709 × 640` | `99.4%` | **`58`** | `true` / `true` | `false` (`0`) | — |
| **`1440×900`** | **Imersivo** | **`1 144 × 766`** | `1 146 × 768` | `99.5%` (**`+94%` área**) | **`58`** | Ocultos | `false` (`0`) | **PASS** |
| **`768×1024`** | Padrão | **`692 × 518`** *(antes `263 × 339`)* | `694 × 520` | `99.3%` (**`+303%` área**) | **`58`** *(antes `272`)* | `false` / `false` | `false` (`0`) | — |
| **`768×1024`** | **Imersivo** | **`742 × 890`** | `744 × 892` | `99.5%` | **`58`** | Ocultos | `false` (`0`) | **PASS** |
| **`375×812`** | Padrão | **`323 × 418`** | `325 × 420` | `99.0%` | **`58`** *(antes `518`, **`-88.8%`**)* | `false` / `false` | `false` (`0`) | — |
| **`375×812`** | **Imersivo** | **`357 × 678`** | `359 × 680` | `99.2%` | **`58`** | Ocultos | `false` (`0`) | **PASS** |

---

## 4. Testes Realizados e Resultados Reais (Quality Gate Completo)

| Verificação | Comando | Resultado | Evidência |
|---|---|---|---|
| **Lint** | `npm run lint` | **PASS** | `0` erros, `0` avisos (`eslint .`) |
| **Build & Isolamento** | `npm run build` (`tsc -b && vite build`) | **PASS** | `2 816` módulos em `16.88s`; `index-BEti2o_l.js` = `78.48 kB` raw / `25.34 kB` gzip; `dist/index.html` com **`0 B`** de `vendor-three`, `vendor-r3f`, `ModelViewerStage` ou `vendor-motion` (`hasThree: false`, `hasR3f: false`, `hasModelStage: false`, `hasMotion: false`) |
| **Vitest (completo)** | `npm run test` | **PASS** | **`21/21` suites · `151/151` testes** (`modelEngine.test.tsx` `8/8`, `modelEngineSecurity.test.tsx` `5/5`, `modelViewer.test.tsx` `10/10`) |
| **E2E Visual** | `OA_E2E_PORT=4186 OA_SCREENSHOT_DIR=%TEMP%\oa-f084-3d-e2e npm run test:e2e` | **PASS** | `E2E Verification PASSED cleanly` (`11/11` rotas + `1440px`/`768px`/`375px`, WebGL `OA-26-101` `192` tris + `OA-26-108` `96` tris, `0` overflow/erros) |
| **Geometria Chromium** | Script temporário `%TEMP%\oa-f084-3d-measure.mjs` (removido após execução) | **PASS** | Preenchimento `≥ 99%` do `<canvas>` em `1440`/`768`/`375`, controlos a `58px`, recolha automática `< 1024px`, Modo Imersivo + `Escape` |

---

## 5. Problemas `P0` / `P1` / `P2`

- **P0:** Nenhum.
- **P1:** Nenhum.
- **P2:** Nenhum novo achado introduzido.

---

## 6. Limitações e Pendências

- Sem bloqueios nem pendências. Ficheiros temporários em `%TEMP%\oa-f084-3d-*` removidos; `main` e `oaworkshop` intocados.

---

## 7. Recomendações

- Integrar `codex/f084-3d-agent-c` juntamente com `codex/f084-core-agent-b` na branch candidata da Fase 08.4 para validação final por `@agent-d`.
