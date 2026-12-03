# Plano 022 — Manutenção Técnica de Dependências de Desenvolvimento (Onda A & Onda B)

- **Estado:** **PROPOSTO / APENAS DOCUMENTAL (AGUARDA AUTORIZAÇÃO HUMANA — NÃO EXECUTADO)**
- **Origem:** Observações `OBS-0861-02` e `OBS-0861-04` da auditoria independente da Fase 08.6.1 sobre `codex/f02-integration-preview` (`e7f2fc341fe556b177aab7bc597d33e4774d33f1`).
- **Contexto de Segurança:**
  - **Auditoria de Produção (`npm audit --omit=dev --audit-level=high`):** **PASS (`0` vulnerabilidades)**.
  - **Auditoria Completa (`npm audit --json`):** Execução concluída com **`11` vulnerabilidades remanescentes exclusivamente em `devDependencies`** (`2 critical`, `1 high`, `8 moderate`), sem exposição em runtime de browser nem no bundle estático `dist/`.
- **Política Estrita:** Proibido executar `npm audit fix --force`, alterações indiscriminadas ou actualizações em conjunto com funcionalidades de produto.

---

## 1. Onda A — Controlled Dependency Maintenance (Não-Major)

### Âmbito Alvo
- `ws` (`8.0.0–8.22.2`, `1 high` — tooling de desenvolvimento/testes).
- `minimatch` (`7.0.0–11.0.7`, `moderate` — resolução de globs em lint-time).
- `typescript-eslint` e `@typescript-eslint/*` (`<=8.72.2`, `moderate` — análise estática).
- Dependências transitivas estritamente relacionadas a estas cadeias.

### Estratégia & Critérios de Aceitação
1. Priorizar actualizações `patch`/`minor` compatíveis (preferencialmente resolução limpa em `package-lock.json` ou bumps `minor` mínimos em `devDependencies` sem breaking changes).
2. Preservar `package.json` de produção (`dependencies`), `src/**` e `ADR-001`–`ADR-010` intocados.
3. **Validação obrigatória (Strict Quality Gate Invariants):**
   - `npm ci` limpo;
   - `npm audit --omit=dev --audit-level=high` = **`0` vulnerabilidades**;
   - Redução verificada dos `7` achados da Onda A em `npm audit --json`;
   - `npm run lint` (`0` erros/avisos), `npm run build` (`0.00 kB` delta nos chunks cliente, `0 B` 3D/Motion em `dist/index.html`), `npx vitest run` (`24/24` suites · `166/166` testes PASS) e `npm run test:e2e` PASS;
   - GitHub Actions oficial (`quality-gate` + `e2e-visual`) 100% PASS em PR dedicado.

---

## 2. Onda B — Testing Infrastructure Upgrade (Major Controlada)

### Âmbito Alvo
- `vitest` (`4.x` → `5.x`, `critical` via `tinypool`).
- `tinypool` (`<=2.1.1`, `2 critical` — *Prototype Pollution gadget in worker/run options*).
- `@vitest/mocker` (`<=4.1.11`, `moderate` — *Path Traversal / manual mock registration*).

### Avaliação de Compatibilidade & Riscos de Migração
1. **Compatibilidade de Ecossistema:** Verificar matriz oficial de suporte entre `vitest@5.x`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `vite` e versão de `Node.js` (local + runner GitHub Actions).
2. **Riscos Principais:** Alterações de API de mocks (`vi.mock`, `vi.spyOn`), timers/fake timers, configuração de ambiente `jsdom`, resolução de módulos CJS/ESM (`three`) e performance dos workers.
3. **Estratégia de Mitigação:** Executar em branch isolada dedicada (`codex/maint-wave-b-vitest-upgrade`), sem misturar com a Onda A, preservando integralmente a cobertura funcional dos **`166` testes existentes (`24/24` suites)** sem enfraquecer asserções nem saltar testes.

### Critérios de Aceitação
1. `npm ci` limpo e compatibilidade confirmada em Node local + CI GitHub Actions.
2. `npm audit --omit=dev --audit-level=high` = **`0` vulnerabilidades** e `npm audit --json` = **`0` vulnerabilidades** (ou registo transparente de eventuais advisories novos).
3. `24/24` suites · `166/166` testes Vitest PASS, `npm run lint` PASS, `npm run build` (`0 B` 3D/Motion) PASS e `npm run test:e2e` PASS.
4. GitHub Actions oficial (`quality-gate` + `e2e-visual`) 100% PASS antes de qualquer aprovação de merge.

---

> **Estado de Autorização:** Este plano é exclusivamente documental. Nenhuma actualização de dependências pode ser executada sem aprovação expressa do utilizador (ex.: `APROVADO: plans/022-dev-dependency-maintenance-plan.md`).
