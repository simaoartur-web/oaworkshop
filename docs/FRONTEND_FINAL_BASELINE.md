# O+A Workspace — Final Frontend Baseline (Referência Canónica Demonstrativa)

- **Versão / Estado do Produto:** **Frontend Demonstrativo Autónomo Completo (Fases 00–08.6.1 CONCLUÍDAS)**
- **Branch Canónica:** `codex/f02-integration-preview`
- **SHA do Código Integrado (Merge PR `#8`):** `e7f2fc341fe556b177aab7bc597d33e4774d33f1` *(equivalência 100% byte-a-byte face ao candidato aprovado `eea55326c8fb0dd898e6bef842666cc3b6f61f18` — `0` diff)*
- **Data de Encerramento da Fase 08:** `2026-12-03`
- **Isolamento do Website Público (`oaworkshop` / `main`):** **0 alterações** introduzidas pelo O+A Workspace. A branch pública `origin/main` evolui de forma independente (observada em `64b58dd7d042899d339f2b36e5ee18cd082d3f0f` à data de encerramento, após `e468fe7` no arranque da Fase 08).
- **Fronteira de Autorização:** Este documento estabelece a referência estável do **frontend demonstrativo**. **Não** constitui autorização para produção empresarial, carregamento de dados reais nem início da Fase 09.

---

## 1. Histórico de Fases Concluídas (`00`–`08.6.1`)

| Fase | Âmbito Principal | Integração / Referência | Estado |
| --- | --- | --- | --- |
| **Fase 00–01** | Isolamento, direcção de arte, tokens O+A, `/login`, `/welcome`, `6` perfis demo, PT/EN | `codex/f02-integration-preview` | **CONCLUÍDA** |
| **Fase 02 / 02.1** | `WorkspaceShell` persistente, `StudioDeskPage`, pesquisa global, notificações, `/workspace/settings` | `codex/f02-integration-preview` | **CONCLUÍDA** |
| **Fase 03** | Biblioteca de Projectos (galeria/lista), assistente 4 passos e dossier vivo 6 secções | `codex/f02-integration-preview` | **CONCLUÍDA** |
| **Fase 04** | Motor 3D WebGL (`.glb`/`.gltf` em sessão + `.skp` documental) e endurecimento `ADR-010` | `codex/f02-integration-preview` | **CONCLUÍDA** |
| **Fase 04.5 / 04.5.1** | Cache canónica imutável, pesquisa pré-normalizada, code-splitting e `0 B` de 3D/Motion no entry | `codex/f02-integration-preview` | **CONCLUÍDA** |
| **Fase 05 (M1 + M2)** | Tarefas, Calendário, Departamentos (`9`), Equipa (`6`) e Biblioteca Técnica (metadados locais) | PR `#1` (`b384928`) | **CONCLUÍDA** |
| **Fase 06** | Publicações (fila privada + preview local PT/EN), Actividade derivada e Relatórios + exportação JSON | PR `#2` (`9533d38`) | **CONCLUÍDA** |
| **Fase 07** | Validação transversal `11/11` rotas, `6/6` perfis, matriz de evidências e entrega demo | PR `#3` (`baa5725` / `1abaa9d`) | **CONCLUÍDA** |
| **Fase 08.1** | Planeamento Product Refinement & UX (Plano 021, `R-01`–`R-15`, roadmap Fases 09–14) | `plans/021` (`5edd313`) | **CONCLUÍDA** |
| **Fase 08.2** | Revisão transversal Design System (`DemoBadge`, `PlateHeader`, `KpiTile`), Shell `01`–`11` e Entrada | PR `#4` (`af9d596`) | **CONCLUÍDA** |
| **Fase 08.3** | `editorialFormatting.ts` (datas UTC, `Milão`/`Milan`, enums PT/EN) e `FilterBar.tsx` (`≥ 44px`) | PR `#5` (`205c1f2`) | **CONCLUÍDA** |
| **Fase 08.4** | Refinamento operacional `01`–`04` e palco 3D imersivo (barra flutuante + painéis recolhíveis) | PR `#6` (`e3105b0`) | **CONCLUÍDA** |
| **Fase 08.5** | Refinamento `05`–`11`, Biblioteca Técnica visual (`R-14`), Parallel Governance v1.0 e Backend Blueprint | PR `#7` (`03011b9` / `b94e9ed`) | **CONCLUÍDA** |
| **Fase 08.6** | Experiência Mobile/Tablet (`375px`/`768px`), Onboarding opcional 4 passos e polimento 3D/A11y | PR `#8` (`e7f2fc3`) | **CONCLUÍDA** |
| **Fase 08.6.1** | Remediação cirúrgica `CVE-2026-137199` (`cross-spawn@7.1.2`), Quality Gate Invariants e QA final | PR `#8` (`e7f2fc3`) | **CONCLUÍDA** |

---

## 2. Funcionalidades Implementadas & Superfície Operacional

- **Entrada & Sessão Demo:** `/login` (6 perfis `DIR-01`..`INV-06`, Estudo Espacial / Corte 1:100, aviso modal demo), `/welcome` (caderno editorial opcional) e guarda de rota determinística.
- **11/11 Pranchas Operacionais em `WorkspaceShell` persistente:**
  1. `01 Studio Desk` (`/workspace`) — prioridades por perfil, atalhos e sincronização live.
  2. `02 Projectos & Motor 3D` (`/workspace/projects`, `/new`, `/:id`, `/:id/model`) — galeria/lista, assistente 4 passos, dossier 6 secções e visualizador 3D WebGL imersivo (`.glb`/`.gltf` em memória de sessão, distinção `.skp`, limite `50 MB`, revogação `ObjectURL`).
  3. `03 Tarefas` (`/workspace/tasks`) — Lista Técnica ↔ Quadro Operacional (`role="tablist"` mobile), criação modal e sincronização com Studio Desk.
  4. `04 Calendário` (`/workspace/calendar`) — Grelha Mensal ↔ Agenda Cronológica derivada (zero sync externo enganoso).
  5. `05 Departamentos` (`/workspace/departments`) — `9` unidades canónicas (`DIR`..`RHU`), `0` honesto em `ADM`/`RHU`, acesso rápido mobile/tablet.
  6. `06 Equipa` (`/workspace/team`) — `6` perfis demonstrativos sem exposição de `demoAccessKey`, filtros combináveis e sync URL `?dept=`.
  7. `07 Biblioteca Técnica` (`/workspace/library`) — catálogo visual por categoria (`MAT`/`SYS`/`EST`), ficha imediata em modal `< 1280px`, alvos `≥ 44px`, estritamente metadados locais (`0` uploads binários).
  8. `08 Publicações` (`/workspace/publications`) — fila editorial privada por omissão com pré-visualização local PT/EN (`PublicationPreviewDialog`).
  9. `09 Actividade` (`/workspace/activity`) — linha cronológica unificada derivada dos `4` repositórios canónicos.
  10. `10 Relatórios` (`/workspace/reports`) — síntese derivada, cartões responsivos mobile, exportação JSON local (`URL.revokeObjectURL`) e folha `@media print`.
  11. `11 Definições` (`/workspace/settings`) — idioma `PT/EN`, `reduceMotionOverride`, `skipWelcomeOnLogin`, reativação do onboarding e `resetAllDemoData()`.
- **Onboarding Interactivo Opcional (`src/features/onboarding/`):** guia nativo O+A de 4 passos (`oa_workspace_onboarding_v1`), dispensável com `Escape`/botão, reativável em `11 Definições`, limpo em `resetAllDemoData()`, compatível com `ADR-008` e `prefers-reduced-motion`.

---

## 3. Arquitetura Atual, Contratos de Dados & Design System

- **Stack Frontend:** React 19, TypeScript (tipagem explícita), Vite (route code-splitting + `manualChunks`), Tailwind/tokens CSS O+A, Three.js + `@react-three/fiber` + `@react-three/drei` (estritamente lazy-loaded), `lucide-react`.
- **Contratos Canónicos de Domínio (`src/data/`):**
  - `projectLibraryRepository` (`oa_workspace_projects_v1`), `tasksRepository` (`oa_workspace_tasks_v1`), `technicalLibraryRepository` (`oa_workspace_technical_library_v1`), `publicationsRepository` (`oa_workspace_publications_v1`), `onboardingState` (`oa_workspace_onboarding_v1`), `DEPARTMENTS` (9 unidades) e `DEMO_USERS` (6 perfis).
  - Invariantes: snapshots imutáveis, sincronização `StorageEvent` cross-tab, rollback atómico em `QuotaExceededError`, formatação editorial centralizada (`src/utils/editorialFormatting.ts`, datas UTC sem desvio de fuso, `Milão`/`Milan` em PT/EN) e limpeza integral em `resetAllDemoData()`.
- **Design System O+A (`docs/DESIGN_SYSTEM.md`):** minimalismo arquitectónico e editorial, raio `0–2px`, alvos tácteis `≥ 44px`, contraste AA de tokens, componentes reutilizáveis (`DemoBadge`, `PlateHeader`, `KpiTile`, `FilterBar`), gestão de foco/drawers/modais sob `ADR-008` e respeito por `prefers-reduced-motion`.
- **Decisões Arquitecturais & Governança Preservadas:** `ADR-001` a `ADR-010` (`docs/DECISIONS.md`), `docs/agent-ops/OPERATING_MODEL.md` (§8 Strict Quality Gate Invariants), `.agents/rules/30-audit-qa-security.md` (§7), `docs/agent-ops/PARALLEL_EXECUTION_GOVERNANCE.md` (v1.0), `Model Governance v1.1` e `Git Delivery Policy v1`.

---

## 4. Testes, Evidências Oficiais & Métricas de Performance

| Verificação | Origem / Run | Estado | Evidência Exacta |
| --- | --- | --- | --- |
| **PR `#8` Quality Gate Oficial** | GitHub Actions [Run #46857226069](https://github.com/simaoartur-web/oaworkshop/actions/runs/46857226069) (`eea5532`) | **PASS** | Isolation, ESLint (`0`), Build (`2 824` módulos), `0 B` 3D/Motion, Vitest (`24/24` · `166/166`), Prod Audit (`0` vulnerabilidades) |
| **PR `#8` E2E Visual Oficial** | GitHub Actions [Run #46857226069](https://github.com/simaoartur-web/oaworkshop/actions/runs/46857226069) (`eea5532`) | **PASS** | `E2E Verification PASSED cleanly` (`11/11` rotas + `1440`/`768`/`375px`) |
| **Pós-Merge Quality Gate Oficial** | GitHub Actions [Run #47117380387](https://github.com/simaoartur-web/oaworkshop/actions/runs/47117380387) (`e7f2fc3`) | **PASS** | `quality-gate` PASS (`1m 46s`, `166/166` Vitest, `found 0 vulnerabilities` em produção) |
| **Pós-Merge `e2e-visual` Oficial** | GitHub Actions [Run #47117380387](https://github.com/simaoartur-web/oaworkshop/actions/runs/47117380387) (`e7f2fc3`) | **SKIPPED** | Comportamento esperado em eventos `push`; **não** contabilizado como `PASS` |
| **Pós-Merge Validação Local (`@agent-d`)** | [08-6-1-POSTMERGE-QA-01-agent-d.md](agent-reports/phase-08/08-6-1-POSTMERGE-QA-01-agent-d.md) (`e7f2fc3`) | **PASS** | `0` diff vs `eea5532`, `lint`, `build`, `166/166` Vitest, `OA_E2E_PORT=4199 npm run test:e2e` PASS |
| **Auditoria de Dependências (Produção)** | `npm audit --omit=dev --audit-level=high` (`e7f2fc3`) | **PASS** | **`0` vulnerabilidades** (`CVE-2026-137199` resolvida via `cross-spawn@7.1.2` em `package-lock.json`) |
| **Auditoria Completa (`npm audit --json`)** | Execução concluída (`OBS-0861-02`) | **CONCLUÍDA — 11 remanescentes** | **`11` vulnerabilidades em `devDependencies`** (`2 critical`, `1 high`, `8 moderate`; `0` exposição em browser/build; ver §6) |
| **Cobertura Combinatória (`396` células)** | `11` rotas × `6` perfis × `2` idiomas × `3` viewports (`OBS-0861-03`) | **Mista (Declarada)** | Executadas directamente (`11/11` E2E + `166/166` Vitest `6/6` perfis & PT/EN) + Equivalência justificada + N/A + **Produto cartesiano integral `396` células: `NOT EXECUTED`** |
| **Certificação Jurídica WCAG 2.2 AA** | Auditoria assistiva manual (NVDA/VoiceOver/JAWS) (`OBS-0861-03`) | **NOT EXECUTED** | Validação técnica automatizada/DOM realizada ≠ certificação jurídica integral WCAG 2.2 AA |

### Métricas de Performance & Bundles (`e7f2fc3` — `08-6-1-PERF-01`)
- `dist/index.html`: `1.74 kB` raw (`0.67 kB` gz) — **`0 B`** de `vendor-three`, `vendor-r3f`, `ModelViewerStage` e `vendor-motion` nos preloads iniciais (`<meta name="robots" content="noindex, nofollow" />` activo).
- Entrypoint: `index-CkoMvL8W.js` `79.60 kB` raw (`25.72 kB` gz) · `index-DrGlr1ny.css` `73.20 kB` raw (`12.51 kB` gz) · `WorkspaceShell-Ct-5jGRs.js` `51.80 kB` raw (`14.15 kB` gz).
- Chunks 3D/Motion (carregados exclusivamente sob demanda): `ModelViewerStage-fFYWHrrg.js` `8.88 kB` (`3.35 kB` gz) · `ProjectModelEnginePage-BdGfvlqD.js` `98.16 kB` (`23.67 kB` gz) · `vendor-motion-ezKDFZLS.js` `122.74 kB` (`40.12 kB` gz) · `vendor-r3f-DFAmaKRO.js` `192.65 kB` (`60.66 kB` gz) · `vendor-three-C7nzwtxH.js` `798.92 kB` (`206.13 kB` gz).
- Pesquisa Global: `0` leituras de `localStorage` por tecla (índice pré-normalizado em memória).

---

## 5. Limitações Demonstrativas (Obrigatórias)

1. **Sem Autenticação Real nem RBAC:** Os `6` perfis demonstrativos alteram apenas a vista editorial no navegador; não existe controlo de acesso server-side nem protecção de dados.
2. **Persistência Estritamente Local (`localStorage`):** Todos os dados residem apenas no navegador local (`oa_workspace_*_v1`), sem sincronização multi-dispositivo nem base de dados remota.
3. **Ficheiros 3D em Memória de Sessão:** Modelos `.glb`/`.gltf` não são enviados para servidor; `.skp` permanece referência documental.
4. **Proibição de Dados Empresariais Reais:** É estritamente proibido carregar dados confidenciais de clientes, ficheiros de obra reais ou PII antes de concluídas e auditadas as Fases 09 e 10.
5. **Sem Integrações Externas Activas:** Zero backend, zero Supabase, zero PWA, zero Google Calendar e zero escrita no website público `oaworkshop`.

---

## 6. Dívida Técnica Remanescente (`OBS-0861-04`)

- **Vulnerabilidades em `devDependencies` (`11` achados em `npm audit --json`, `0` exposição em produção/browser):** tratadas em plano documental dedicado — [plans/022-dev-dependency-maintenance-plan.md](../plans/022-dev-dependency-maintenance-plan.md) (**Onda A** não-major: `ws`, `minimatch`, `typescript-eslint`; **Onda B** major controlada: `vitest`, `tinypool`, `@vitest/mocker`), sujeito a aprovação humana futura.
- **Avisos conhecidos sem impacto em produção:** depreciação de runtime nas GitHub Actions, aviso `THREE_CJS_DEPRECATED` em Vitest/jsdom e aviso Vite sobre tamanho do chunk lazy `vendor-three` (`798.92 kB` raw / `206.13 kB` gz, mitigado por lazy-loading estrito).

---

## 7. Condições de Entrada para o Futuro RFC da Fase 09 (Backend)

Esta baseline serve de ponto de partida canónico para a **Fase 09** (ainda **não autorizada**), que exigirá obrigatoriamente:
1. Alinhamento com a direcção tecnológica aprovada em [docs/BACKEND_FOUNDATION_BLUEPRINT.md](BACKEND_FOUNDATION_BLUEPRINT.md) (TypeScript, NestJS + Fastify, Supabase PostgreSQL/Auth/Storage/Realtime, Modular Monolith, API versionada, PWA).
2. RFC formal e novas decisões registadas em `docs/DECISIONS.md` preservando os contratos canónicos `src/data/*Types.ts` e o modo demonstrativo/isolado.
3. Preservação absoluta do isolamento do website público `oaworkshop` (`main`).
4. Aprovação humana expressa do plano/RFC antes de qualquer implementação, instalação de dependências ou criação de infraestrutura.
