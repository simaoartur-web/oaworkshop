# O+A Workspace — Backend Foundation & Evolution Blueprint

- **Versão:** 1.0 · 30 de Novembro de 2026
- **Estado:** Direcção tecnológica aprovada pelo responsável humano; implementação NÃO autorizada. Documento preparatório para RFC e plano da Fase 09.
- **Repositório:** `simaoartur-web/oaworkshop`
- **Linha interna:** `codex/f02-integration-preview` · referência documental `230bae1c3c7dabd7c39ac305ba9d06ac67808ec9` (não constitui a futura baseline da Fase 09).
- **Destino:** `docs/BACKEND_FOUNDATION_BLUEPRINT.md`
- **Referências:** `docs/PRODUCT_EVOLUTION_ROADMAP.md`, `docs/PRODUCT_SPEC.md`, `docs/MOCK_DATA_CONTRACTS.md`, `docs/INTEGRATION_FUTURE.md`, `docs/DECISIONS.md`, Plano 021, Model Governance v1.1.

## 1. Visão e fronteira de autorização

Evoluir a demonstração React existente para uma plataforma empresarial interna segura, persistente, multi-utilizador e instalável como PWA, preservando a identidade editorial O+A, os contratos de domínio, os fluxos aprovados e o isolamento absoluto do website público.

Concluir as Fases 08.5 e 08.6 antes de implementar o backend. A Fase 09 exige RFC/plano próprio e ADRs aprovados. Nenhum dado empresarial real, PII, segredo ou ficheiro real pode entrar no sistema antes da aprovação dos controlos das Fases 09–10 e da autorização aplicável ao ambiente; o piloto com colaboradores reais permanece na Fase 14. Utilizar dados sintéticos em desenvolvimento e testes.

## 2. Stack e decisões de arquitectura

| Camada | Direcção aprovada | Condição de implementação |
|---|---|---|
| Interface | React + TypeScript + Vite existentes | Sem reescrita global |
| Backend | TypeScript + NestJS + Fastify | Runtime Node.js LTS compatível, versões fixadas no RFC |
| Arquitectura | Monólito modular, API REST versionada `/api/v1` | Módulos de domínio, contratos tipados, OpenAPI e validação em runtime |
| Base de dados | Supabase PostgreSQL | Esquema relacional, migrações SQL versionadas, RLS, índices, transacções |
| Identidade | Supabase Auth | Sessão segura/BFF, MFA, SSO/OIDC conforme plano e suporte contratado |
| Ficheiros | Supabase Storage privado | Autorizações, URLs assinadas, validação e quarentena |
| Eventos | Supabase Realtime | Apenas canais autorizados e sincronização verificável |
| Cache e filas | Redis / BullMQ ou equivalente | Adopção condicional a métricas e ADR; sem dependências prematuras |
| Infraestrutura | Docker, CI/CD GitHub Actions | Hosting, região, custos e SLO por decidir no RFC |
| Carga | k6 ou equivalente validado | Cenários reproduzíveis e orçamento de recursos |
| Distribuição | PWA instalável | Suporte por plataforma, cache seguro, validação na fase aprovada |

A API NestJS constitui a fronteira de lógica de negócio e autorização das operações. O Supabase fornece serviços geridos; não substituir a camada de negócio por chamadas indiscriminadas a partir dos componentes React. As excepções (ex.: upload directo autorizado, canais Realtime) devem ter contratos e políticas próprias. Não implementar microserviços nesta etapa; separar workers apenas quando a operação o exigir. Go, Rust ou Python poderão ser avaliados para processamento CAD/3D especializado, mediante necessidade medida e ADR.

## 3. Topologia lógica

```text
Browser / PWA (React + TS)
       | HTTPS / API v1
       v
NestJS + Fastify (BFF/API, validação, RBAC, lógica, auditoria)
       |-- Supabase Auth (identidade)
       |-- PostgreSQL (dados, transacções, políticas RLS)
       |-- Storage privado (uploads autorizados e downloads assinados)
       |-- Realtime (eventos autorizados)
       `-- Workers / filas / cache, quando justificados
```

Separar ambientes local, teste, staging/piloto e produção, com credenciais, projectos Supabase e políticas próprias. A API deve ser stateless quanto à lógica de negócio, suportando réplicas e um mecanismo de sessão partilhado ou verificável. Validar a estratégia de connection pooling e limites de ligações. Escolher região considerando Maputo e Milão, latência medida, residência de dados, custos e disponibilidade.

### Estrutura conceptual (não autoriza reorganização actual)

```text
apps/web/                 # frontend existente, migração só se aprovada
apps/api/src/             # módulos NestJS
apps/worker/              # apenas quando necessário
packages/contracts/       # contratos partilhados e DTOs públicos
packages/validation/      # schemas runtime, se justificado
supabase/migrations/      # migrações SQL versionadas
supabase/tests/           # testes de políticas e integridade
supabase/seed.sql         # dados sintéticos
infrastructure/           # configuração e deployment internos
tests/                    # integração, carga, segurança
plans/                    # planos autorizados
docs/                     # RFCs, ADRs e relatórios
```

Não mover o frontend nem alterar `main`, deploy, SEO ou website público para adoptar esta estrutura. A estratégia de separação de packages/repositórios é decisão pendente do RFC.

## 4. Domínios, contratos e dados

Módulos: identidade/utilizadores/permissões, projectos/revisões, departamentos/equipa, tarefas/calendário, documentos/activos 3D, biblioteca técnica, publicações, actividade, relatórios, notificações, integrações e auditoria. Cada módulo deve declarar proprietário, interfaces, transacções e limites de responsabilidade.

- Inventariar `src/data/*Types.ts` e repositórios `oa_workspace_*_v1`; derivar DTOs/schemas versionados, mantendo compatibilidade ou migração explícita. Não confiar apenas nos tipos TypeScript para validar pedidos.
- Modelo relacional normalizado, chaves estrangeiras, unicidade, restrições de integridade e índices guiados por consultas. Avaliar organização/estúdio, pertença e escopo de projectos desde o desenho; não prometer multi-tenancy comercial sem decisão específica.
- Adoptar adaptadores demo e remotos separados; nunca importar automaticamente localStorage demonstrativo para produção. Estratégia incremental de migração com dados sintéticos, paridade de fluxos, rollback e testes de compatibilidade.
- Paginação, filtros, ordenação estável, limites de payload, erros uniformes, versão de API, datas UTC para instantes e regras explícitas para datas civis e fusos `Africa/Maputo` / `Europe/Rome`.
- Operações críticas com transacções, idempotência, controlo de concorrência (ex.: versionamento optimista), eventos confiáveis quando necessário e rastreabilidade. Não utilizar Realtime como fonte de verdade nem assumir entrega exactamente uma vez.

## 5. Segurança, identidade e privacidade

- Supabase Auth como provedor de identidade; API valida a sessão/token e aplica autorização por acção e recurso. Sessão browser preferencialmente com cookies HttpOnly/Secure/SameSite e protecção CSRF, renovação/revogação e timeouts; RFC define fluxo exacto, SSO/MFA e recuperação.
- Deny-by-default, menor privilégio, RBAC e políticas RLS por utilizador/organização/projecto. Chamadas com identidade do utilizador ou papéis de BD restritos; não usar `service_role` para operações ordinárias nem presumir que RLS protege chamadas privilegiadas que a contornam. Testar acessos cruzados, alterações de papel e revogação. Chaves privilegiadas exclusivamente em serviços autorizados.
- Segredos em secret manager/variáveis protegidas; TLS, CORS explícito, limites de pedidos, validação de entrada, logs sem PII e trilho de auditoria protegido contra alteração por utilizadores comuns. Definir retenção, acesso e exportação auditáveis.
- Storage privado: autorização antes de emitir URL assinada, duração limitada, upload retomável quando suportado, validação de tamanho/tipo/assinatura, quarentena, análise de conteúdo e verificação de autorização no download. Preservar ADR-010; não assumir renderização nativa de SKP. Conversão CAD/3D isolada, assíncrona e sujeita a licenciamento/validação.
- Backup, restauração e recuperação de desastre verificáveis; política de retenção e metas RPO/RTO a aprovar. Auditorias de dependências completas, incluindo ferramentas de desenvolvimento/CI, testes negativos, ameaça e revisão de segurança antes do piloto.

## 6. Performance e capacidade

Metas iniciais de engenharia, não garantias de capacidade, custo ou disponibilidade. Ratificar no RFC com volumes, mistura de operações, latência de rede, percentis, duração, tamanho de dados, região e recursos definidos.

| Indicador | Meta inicial proposta |
|---|---|
| Utilizadores simultâneos | 100 no cenário normal |
| Expansão | 500–1.000 utilizadores simulados em teste de capacidade |
| P95 de leituras comuns | <300 ms no perímetro da API definido no RFC |
| P95 de escritas comuns | <500 ms no mesmo perímetro |
| Erros sob carga normal | <0,1% de pedidos válidos (definir janela e exclusões) |
| Disponibilidade de produção | 99,9% como SLO, não SLA garantido |
| Exposição não autorizada | 0 nos cenários de teste; objectivo de segurança |
| Perda de escritas confirmadas | 0 como objectivo de integridade; medir recuperação de falhas |
| Recuperação | Restauros e procedimentos testados; RPO/RTO por aprovar |

Medir carga API e transferências de ficheiros separadamente. Executar baseline, carga normal, stress, soak, recuperação e testes com rede degradada. Observar latência, CPU, memória, I/O, utilização do pool, filas e consultas lentas; medir também UX real nos dois estúdios. Usar índices, análise de planos, paginação, limites, timeouts e backpressure antes de introduzir cache/filas. Usar cache apenas com política de invalidação e isolamento. Processamento pesado fora do ciclo síncrono HTTP; uploads directos autorizados para Storage evitam passar bytes pesados pela API quando adequado. Nenhuma afirmação de capacidade sem evidência.

## 7. PWA e experiência instalável

Manter a aplicação React e evoluir para PWA com manifest, ícones, app shell, service worker, instalação e actualização controlada. Validar Windows, macOS, Android e iOS conforme capacidades do browser; push e background sync não têm suporte uniforme. Preparar requisitos durante o RFC; implementar em missão expressamente autorizada, com validação de produção na Fase 14 (ou antecipação formalmente aprovada).

Offline inicialmente limitado à shell e conteúdo explicitamente não sensível; dados empresariais, tokens, respostas privadas e documentos não devem entrar em caches indiscriminados. Qualquer fila offline de escritas reais exige desenho de conflitos, idempotência, segurança, purga por logout e aprovação prévia. Testar actualização, recuperação e isolamento de sessão.

## 8. Roadmap, gates e paralelismo

O `PRODUCT_EVOLUTION_ROADMAP.md` permanece a fonte de precedência. As fases são gates de aprovação; missões independentes dentro da fase autorizada podem executar em paralelo após congelamento dos contratos. Nenhuma implementação de fase futura começa por inferência. Preparação documental é permitida quando expressamente autorizada.

| Fase | Objectivo e gate | Tracks possíveis após autorização |
|---|---|---|
| 08.5–08.6 | Refinamento frontend e QA final | Módulos disjuntos, onboarding, acessibilidade, QA; sem backend |
| 09 | RFC, ADRs, persistência e API fundacional | Schema/migrations; API/adaptadores; infra/CI; QA de integração/carga. RFC e interfaces primeiro |
| 10 | Identidade, RBAC/RLS e segurança | Auth/sessões; políticas de autorização; auditoria; testes adversariais. Segurança aprovada antes de dados reais |
| 11 | Operação real e documentos/3D | Projectos avançados; storage/versionamento; processamento 3D; QA. Depende 09–10 |
| 12 | Colaboração, Calendar e BI | Realtime; OAuth/Calendar; métricas/relatórios; QA. Depende 09–11 |
| 13 | Pipeline editorial público seguro | Projecção allowlist, aprovações, staging e preservação SEO. Depende 09–11 e autorização editorial; eventual execução paralela à 12 requer revisão formal do calendário de fases |
| 14 | Piloto, produção e endurecimento | PWA/compatibilidade, observabilidade, DR, segurança/acessibilidade e piloto; depende dos gates 09–13 |

### Fase 09: sequência de referência (a converter em plano/RFC aprovado)

1. Inventário de contratos e fluxos, ameaças, volumes, restrições, orçamento; ADR de arquitectura, modelo de dados, API, fronteiras de auth/RLS, infraestrutura e estratégia de migração. Aprovação humana antes de código.
2. Contratos congelados e DAG: Agent A (dados/migrations); Agent B (API/contratos/adaptadores, mediante papel explícito de backend); Agent C (infra/CI ou performance, com mudança de papel aprovada); Agent D (QA independente, matriz de testes e evidências). O coordenador define propriedade, interfaces e modelo T0–T3.
3. Implementação em branches isoladas, testes de contrato e integração com Supabase local/staging sintético; integrar por dependência, validar migrações e rollback, segurança de dados e carga inicial.
4. PR e CI oficiais, relatório consolidado, auditoria independente e aprovação humana de merge. Fase 10 não iniciada sem autorização.

## 9. Decisões ainda abertas no RFC

- Versões exactas do runtime/framework, cliente SQL/ORM e mecanismo de migrações sem duplicidade.
- Organização do repositório, alojamento API/worker, regiões, plano Supabase, limites de egress/storage, orçamento mensal e estratégia de crescimento.
- Sessões, SSO/MFA, papéis efectivos, fronteiras de acesso, ameaça e política de retenção/backup.
- Dimensionamento de dados/ficheiros, cenários de carga, SLO/SLI, RPO/RTO e necessidade de Redis/filas.
- Estratégia de conversão CAD/SKP, compatibilidade, licenciamento e limites de uploads.
- PWA: escopo offline, push, suporte por plataforma e fase de implementação.
- Separação futura de serviços e eventual paralelismo entre fases dependentes, sujeito a aprovação humana.

## 10. Definition of Done para futuras fases de backend

Plano e ADR aprovados, contratos e migrações versionados, evidência de testes automatizados e negativos, checks oficiais por SHA, ausência de P0/P1 abertos, riscos aceites explicitamente, documentação operacional, rollback/restauração testados conforme fase, nenhum segredo no Git, isolamento do site público e aprovação humana antes de merge/deploy. A contagem de testes e as metas propostas nunca substituem evidência funcional, de segurança e de carga.

**Nota final:** este documento conserva as decisões tecnológicas e metas aceites na conversa de 30/11/2026. Não é RFC aprovado de implementação, não cria infraestrutura, não altera o roadmap vigente e não autoriza a Fase 09.
