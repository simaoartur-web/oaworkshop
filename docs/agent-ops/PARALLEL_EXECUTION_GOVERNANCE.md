# O+A Workspace — Parallel Execution Governance v1.0

- **Data:** 30 de Novembro de 2026
- **Estado:** Princípios de execução paralela aprovados pelo responsável humano; integração normativa através de PR autorizado.
- **Destino:** `docs/agent-ops/PARALLEL_EXECUTION_GOVERNANCE.md`
- **Complementa:** `docs/agent-ops/OPERATING_MODEL.md`, `docs/agent-ops/TASK_CONTRACT.md`, `.agents/rules/50-model-governance.md` (Model Governance v1.1). Não altera a hierarquia de modelos.

## 1. Autoridade e papéis

Fases continuam a ser gates de aprovação. O coordenador pode organizar missões independentes simultâneas dentro do âmbito expressamente autorizado. Não inicia fases, não escreve funcionalidades e não faz merge final sem aprovação humana. O papel padrão de cada agente mantém-se; redistribuição excepcional só com autorização humana expressa e contrato de missão delimitado, incluindo ficheiros e risco. Agent D mantém independência de QA, sem alterações a código de produção. Agent C, quando autorizado a implementar, deixa de ser auditor independente do seu próprio trabalho; a validação independente cabe a D ou a outro auditor autorizado que não tenha escrito o código.

## 2. Oito princípios obrigatórios

1. **Dependency analysis:** DAG de missões com predecessores, entregáveis e gates. Paralelizar só o que não depende de implementação não entregue; não esperar por tarefas sem dependência.
2. **File ownership:** lista exacta e disjunta de ficheiros por missão. Partilhados (locales, Design System, tipos, setup, package, PROJECT_MAP) têm um único proprietário; conflitos resolvidos antes de editar. Excepções exigem contrato actualizado e autorização aplicável.
3. **Canonical baseline:** fixar SHA remoto autorizado e worktree/branch por missão. Se houver preparação normativa comum, todos partem do mesmo commit documental descendente da baseline; registar ambos os SHAs. Sem force push.
4. **Contract first:** congelar interfaces, DTOs, tokens e fronteiras antes de implementar; alterações partilhadas devem ter dependência explícita e revisão antes de consumo. Não alterar contratos canónicos sem autorização.
5. **Independent missions:** coordenador classifica T0–T3 e escolhe modelos conforme Model Governance v1.1; mobiliza apenas agentes necessários. Trabalhos de preparação QA podem começar em paralelo; execução final espera a integração.
6. **Independent QA:** D prepara matriz e baseline sem implementar funcionalidades. Se encontrar defeitos, devolve ao proprietário; reporta evidência reproduzível e verifica correcções. Testes auxiliares apenas quando autorizados.
7. **Integration gate:** integrar por dependência, validar contratos e diff, correr checks dirigidos por track e um Quality Gate completo consolidado por SHA candidato; CI oficial PR e E2E obrigatório para o gate da fase. Distinguir PASS, FAIL, SKIPPED e não executado. Novo SHA de código exige revalidação proporcional e CI oficial.
8. **Human approval:** PR para preview, relatório consolidado e auditoria; merge, deploy, nova fase, novos trabalhadores e expansão do âmbito dependem de aprovação humana explícita. Nenhuma alteração ao website público.

## 3. TASK_CONTRACT — campos adicionais

- Track ID, papel autorizado nesta missão (padrão ou excepcional), classificação T0–T3, modelo/esforço real e fallback.
- Baseline canónica e SHA de arranque comum, branch/worktree, predecessors, outputs e interfaces congeladas.
- Ficheiros exactos de escrita, leitura autorizada, proprietário de partilhados, critérios de aceitação e testes dirigidos.
- Estado `READY`, `RUNNING`, `BLOCKED`, `READY_FOR_QA`, `QA_PASSED`, `FAILED` ou `DONE` (DONE segue Git Delivery Policy v1).
- Autoridade para escrita, referência à aprovação humana e hard stops existentes.
- Relatório Markdown, commit, push, evidências, limitações, classificação P0/P1/P2 e verificação pelo coordenador.

## 4. Protocolo de execução

```text
Autorização humana -> planeamento/DAG -> contratos e baseline congelados
    -> tracks independentes + preparação QA em paralelo
    -> integração ordenada -> QA independente -> CI oficial do PR
    -> auditoria externa ao swarm -> autorização humana -> merge
```

Preservar regras de economia de tokens, limites de repetição de testes, comunicação do Swarm Board e Git Delivery Policy. Usar `/swarm` ou `/teamwork` conforme Operating Model e autorização expressa. Não criar trabalhadores adicionais. Se não houver modelos autorizados ou houver conflito de propriedade, parar a missão afectada; as independentes podem continuar sem ampliar o âmbito.

## 5. Aplicação inaugural: Fase 08.5

| Track | Agente | Âmbito | Papel |
|---|---|---|---|
| `08-5-STRUCTURE-01` | A | R-09 Departamentos/Equipa; R-11 Definições | Excepção UI limitada a esta missão |
| `08-5-LIBRARY-01` | B | R-14 Biblioteca Técnica | Frontend/UX |
| `08-5-EDITORIAL-01` | C | R-10 Publicações/Actividade/Relatórios | Excepção de implementação limitada; não auditor do próprio código |
| `08-5-QA-01` | D | Matriz baseline, QA integrado, regressões | Independente, sem código de produção |

O coordenador deve verificar a fronteira física entre Departamentos, Equipa e Biblioteca Técnica e quaisquer traduções/repositórios partilhados. Se os ficheiros não forem separáveis sem alteração fora do âmbito, atribuir o ficheiro comum a um único agente ou tornar a dependência sequencial. Não forçar paralelismo artificial nem refactor global.

A e C podem implementar apenas após a actualização normativa e publicação dos contratos aprovados para a 08.5. Esta autorização excepcional não se estende a missões posteriores. Manter zero backend, zero novas dependências, zero dados reais, zero mudanças em main/site público e não antecipar a 08.6.

## 6. Harmonização documental

Antes de mobilizar agentes, reconciliar `OPERATING_MODEL.md`, `TASK_CONTRACT.md`, Plano 021, `PROJECT_MAP.md` e regras aplicáveis em `AGENTS.md` / `.agents/rules/` para evitar contradições entre papéis padrão e excepções aprovadas. Registar mudança de distribuição da 08.5 sem alterar requisitos nem critérios do plano. Model Governance v1.1, política de Git e protecções existentes permanecem em vigor. Integrar as mudanças de governança e o blueprint de backend no mesmo candidato mediante commits documentais separados, submetidos a aprovação de merge.
