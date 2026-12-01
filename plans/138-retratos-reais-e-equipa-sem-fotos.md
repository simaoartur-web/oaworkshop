# Plano 138 — Retratos da direcção e equipa sem fotografias

> **Estado:** CONCLUÍDO — aguarda declaração de branch canónica para integração
> **Data:** 2026-12-01
> **Branch prevista:** `codex/fix-retratos-equipa`
> **Aprovação:** concedida pelo utilizador em 2026-12-01 (`APROVADO: plans/138-retratos-reais-e-equipa-sem-fotos.md`)
> **Base:** `codex/feat-refinamento-our-team` (Plano 137 em validação)

## Objectivo

Substituir os retratos actualmente associados a Osvaldo Luís e Artur Simão pelas duas imagens fornecidas pelo utilizador e retirar as fotografias dos seis colaboradores da secção `Our Team` e dos respectivos perfis. Preservar nomes, funções e interacções existentes.

## Contexto e estado actual

- `src/data/team.ts` associa fotografias aos oito membros. Os dois retratos da direcção também surgem no painel de perfil; os seis retratos dos colaboradores aparecem na faixa expansível e no painel.
- O Plano 137 aprovado previa as seis fotografias dos colaboradores. O novo pedido inverte essa decisão e exige plano e aprovação próprios, conforme `AGENTS.md` § 2.
- O utilizador identificou expressamente a **imagem 1 (homem com óculos) como Osvaldo** e a **imagem 2 (homem sorridente) como Artur**.
- Os ficheiros fornecidos são PNG de 1320 × 1192 px e 1278 × 1230 px, respectivamente. Não foi detectado canal alfa. A sua utilização pública decorre do pedido do utilizador.
- Há uma alteração preexistente, alheia a este plano, em `plans/135-slideshow-autoplay-sem-playback.md`; será preservada.

## Âmbito incluído

1. Substituir `public/images/team/osvaldo.png` e `artur.png` pelos PNG fornecidos, respectivamente, e gerar os WebP correspondentes pelo pipeline Sharp existente. Confirmar enquadramento nos cartões e nos painéis.
2. Definir `image: null` para os seis colaboradores em `src/data/team.ts`, mantendo a identificação textual pública. Usar o monograma existente como representação visual neutra e evitar iniciais duplicadas no cartão.
3. Retirar do repositório público os seis pares PNG/WebP de colaboradores que deixam de ser usados. Confirmar que nenhum consumidor permanece.
4. Ajustar apenas os estilos da secção necessários à leitura e à composição dos monogramas nas larguras previstas, sem alterar a estrutura editorial nem a navegação.
5. Actualizar `PROJECT_MAP.md`, `plans/README.md` e este plano com o resultado e as verificações.

## Fora do âmbito

- Alterar nomes, cargos, experiência, biografias, traduções, redes sociais ou fotografias noutras secções.
- Criar ou gerar retratos substitutos para os colaboradores.
- Acrescentar dependências, serviços, back-end ou publicar em `main`.

## Ficheiros previstos

- `public/images/team/osvaldo.png`, `artur.png`, `osvaldo.webp`, `artur.webp` — retratos substituídos e derivados optimizados.
- `public/images/team/{mivas-massingue,edson-camba,leticia-munguambe,maxime-zabrodin,neide-daude,imran-jafar}.{png,webp}` — remoção dos ficheiros que deixam de ter uso.
- `src/data/team.ts` — retratos da direcção e `image: null` para os restantes membros.
- `src/components/home/TeamMember.tsx`, `src/components/home/team.css` — apenas se necessários para eliminar monogramas repetidos e manter a composição legível.
- `PROJECT_MAP.md`, `plans/README.md`, este plano — documentação do novo estado.

## Etapas

1. Após aprovação, criar a branch prevista a partir da branch actual e preservar a alteração preexistente do Plano 135.
2. Trocar os dois PNG da direcção, gerar os WebP e rever o recorte `objectPosition` em cartão e painel.
3. Desassociar e remover os retratos dos seis colaboradores; manter um único monograma por pessoa.
4. Verificar visual e funcionalmente, executar as verificações automáticas e documentar os resultados.

## Riscos e salvaguardas

- **Associação errada dos retratos:** usar o mapeamento confirmado pelo utilizador e verificar os dois nomes na interface.
- **Corte dos rostos:** inspeccionar cartão e painel nas larguras de qualidade; ajustar apenas `objectPosition` se necessário.
- **Regressão na grelha de seis colaboradores:** verificar iniciais, alinhamento, nomes, funções, botão e abertura de perfil em PT/EN.
- **Remoção de recursos ainda usados:** pesquisar referências antes da remoção e confirmar ausência de pedidos aos caminhos antigos.
- **Ficheiros de origem temporários:** confirmar a existência dos anexos antes de copiar; caso não existam, solicitar novamente os dois ficheiros.

## Critérios de aceitação

- Osvaldo apresenta a imagem 1 e Artur a imagem 2, nos cartões e respectivos painéis, com enquadramento correcto.
- Os seis colaboradores apresentam monogramas únicos, sem fotografias, tanto na faixa como nos painéis; nomes e funções permanecem.
- `Discover our team`, `View profile`, foco, teclado e fecho de painéis continuam operacionais.
- Sem corte de conteúdo nem deslocação horizontal a 375, 768 e 1440 px; aparência coerente em PT e EN.
- Os doze ficheiros dos retratos não usados deixam de existir no projecto e nenhuma referência activa aponta para eles.

## Verificações

- `npm run lint`, `npm run build`, `npm test`, `git diff --check`.
- Inspecção visual no navegador a 375, 768 e 1440 px em PT e EN, incluindo grelha expandida e painéis de liderança e colaborador.
- Rever `git diff` para limitar a alteração ao âmbito aprovado e confirmar que a alteração preexistente do Plano 135 não é incluída.

## Registo de decisões e desvios

- 2026-12-01: proposta redigida após pedido de substituição dos retratos e anonimização visual dos restantes membros.
- 2026-12-01: aprovação expressa recebida; criada a branch `codex/fix-retratos-equipa` a partir de `codex/feat-refinamento-our-team`. A alteração preexistente do Plano 135 permanece por tratar fora deste âmbito.
- 2026-12-01: substituídos os PNG da direcção pelos anexos confirmados e regenerados os WebP (`osvaldo.webp`: 44,82 KB; `artur.webp`: 47,07 KB). Os seis colaboradores passaram a `image: null`, com um monograma por pessoa, e os doze recursos antigos foram removidos. O palco dos monogramas foi reduzido para `7rem` para preservar o ritmo editorial sem espaço reservado a fotografias.
- 2026-12-01: a decisão histórica do Plano 137 sobre os seis retratos fica substituída por este plano apenas na apresentação da equipa. Nomes, funções, perfis, grelha e restantes secções mantêm-se.

## Resultado

- `npm run lint`: passou, sem erros.
- `npm run build`: passou; 64 rotas pré-renderizadas. Avisos preexistentes do Browserslist, de uma classe CSS gerada (`--tracking-*`) e do bloco JavaScript acima de 500 KB.
- `npm test`: 49/49 testes passaram. A execução imprimiu avisos de WebSocket sobre a porta `24678` já ocupada, sem falhas nos testes.
- Navegador local: PT e EN a 375, 768 e 1440 px, sem overflow horizontal nem cartões cortados; dois retratos carregados e seis colaboradores sem imagens, cada um com um monograma. Perfis de Artur e Mivas verificados; fecho por `Escape`, foco no botão de fecho e consola sem erros.
- `git diff --check`: sem erros de espaços em branco; Git emitiu apenas um aviso de conversão LF → CRLF em `src/data/team.ts`.
- Diff revisto: alterações limitadas aos retratos, apresentação da equipa e documentação do Plano 138. A alteração preexistente do Plano 135 não será incluída no commit.
