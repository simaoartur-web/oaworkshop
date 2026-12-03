# Planos do projecto

Este directório é a fonte de verdade para iniciativas que alteram o projecto. Nenhuma execução começa sem um plano aprovado pelo utilizador.

A única excepção é a chave exacta e sensível a maiúsculas/minúsculas `Implementação forçada`, escrita pelo utilizador no pedido correspondente. A chave dispensa o plano e a aprovação prévios, mas mantém o âmbito declarado, o ramo alternativo, as salvaguardas, as verificações e a aceitação antes da integração em `main`.

## Numeração

- `000–009`: governação e decisões fundadoras;
- `010–099`: arquitectura, produto e qualidade;
- `100–899`: funcionalidades e correcções planeadas;
- `900–999`: RFCs e iniciativas futuras de grande impacto.

Usar nomes como `NNN-descrição-curta.md`. Não reutilizar um número com significado diferente.

## Estados

`RASCUNHO` → `PROPOSTO` → `APROVADO` → `EM EXECUÇÃO` → `EM VALIDAÇÃO` → `CONCLUÍDO` → `CANÓNICO`

Estados excepcionais: `BLOQUEADO`, `SUBSTITUÍDO` e `CANCELADO`. Registar sempre a razão e a data.

`CONCLUÍDO` significa que o trabalho e as verificações terminaram na branch. `CANÓNICO` significa que o utilizador aceitou o resultado para integração em `main`.

## Aprovação

Forma recomendada:

```text
APROVADO: plans/NNN-descrição-curta.md
```

Uma alteração material ao âmbito, riscos ou decisões invalida a aprovação anterior até nova confirmação.

## Modelo de plano

```markdown
# Título

> **Estado:** PROPOSTO
> **Data:** AAAA-MM-DD
> **Branch prevista:** codex/tipo-descrição
> **Aprovação:** pendente

## Objectivo

## Contexto e estado actual

## Âmbito incluído

## Fora do âmbito

## Ficheiros previstos

## Etapas

## Riscos e salvaguardas

## Critérios de aceitação

## Verificações

## Registo de decisões e desvios

## Resultado
```

## Índice

| Número | Estado | Plano |
|---:|---|---|
| 000 | CANÓNICO | `000-plano-mestre-governacao-e-front-end.md` |
| 010 | CANÓNICO | `010-limpeza-publica-e-bilingue.md` |
| 080 | CANÓNICO | `080-seo-infraestrutura-indexacao.md` |
| 082 | CANÓNICO | `082-seo02-en-first-correcao.md` |
| 084 | CANÓNICO | `084-seo03-identidade-resultados.md` |
| 120 | CANÓNICO | `120-organograma-da-equipa.md` |
| 121 | CANÓNICO | `121-equipa-perfis-interactivos.md` |
| 122 | CANÓNICO | `122-equipa-refinamento-editorial.md` |
| 123 | CANÓNICO | `123-perfil-individual-e-redes-sociais.md` |
| 124 | CANÓNICO | `124-design-mastery-playbook.md` |
| 125 | SUBSTITUÍDO | `125-workshop-showcase-editorial.md` |
| 126 | CANÓNICO | `126-reforma-abertura-website.md` |
| 127 | CANÓNICO | `127-workshop-section-r02-1.md` |
| 128 | CANÓNICO | `128-portfolio-section-r03.md` |
| 129 | CANÓNICO | `129-simplificacao-estrutural-r04.md` |
| 130 | CANÓNICO | `130-release-01-publicacao-dominio-principal.md` |
| 131 | CANÓNICO | `131-seccao-institucional-workshop-r05.md` |
| 132 | CANÓNICO | `132-refinamento-ux-ui-mobile-hero-continuidade.md` |
| 133 | CANÓNICO | `133-redesign-seccao-our-team.md` |
| 134 | CANÓNICO | `134-performance-imagens-autoplay-fades.md` |
| 135 | EM EXECUÇÃO | `135-slideshow-autoplay-sem-playback.md` |
| 136 | EM VALIDAÇÃO | `136-revisao-landing-oa-nov2026.md` |
| 137 | EM VALIDAÇÃO | `137-refinamento-our-team-colaboradores.md` |
| 138 | CONCLUÍDO | `138-retratos-reais-e-equipa-sem-fotos.md` |
| 139 | CONCLUÍDO | `139-retrato-imran-jafar.md` |
| 140 | CANÓNICO | `140-integracao-landing-main.md` |
| 141 | CONCLUÍDO | `141-colaboradores-editoriais-cinco-mais-imran.md` |
| 142 | CONCLUÍDO | `142-dm-01-1-refinamento-editorial-our-team.md` |
| 143 | CANÓNICO | `143-publicacao-dm-01-1-main.md` |
| 144 | CONCLUÍDO | `144-correcao-avisos-css-bundle.md` |
| 145 | EM EXECUÇÃO | `145-publicacao-correcao-css-bundle-main.md` |

## Roteiro proposto

Os seguintes planos serão criados individualmente e submetidos a aprovação antes de execução:

| Número | Iniciativa | Resultado esperado |
|---:|---|---|
| 020 | Auditoria de design | consolidar tokens e padrões repetidos |
| 030 | Arquitectura de informação | validar páginas, navegação e percursos |
| 040 | Conteúdo e internacionalização | rever PT/EN, dados locais e microtexto |
| 050 | Acessibilidade e responsividade | corrigir teclado, contraste e multi-ecrã |
| 060 | Desempenho e recursos | reduzir JavaScript, imagens e custo de movimento |
| 070 | Qualidade e testes | acrescentar testes unitários e ponta-a-ponta |
| 080 | SEO e publicação | metadados, domínio e verificações de publicação |
| 900 | RFC de back-end futuro | avaliar necessidades apenas após o front-end canónico |
