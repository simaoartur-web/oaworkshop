# Plano 141 — Colaboradores editoriais: cinco perfis e Imran

> **Estado:** CONCLUÍDO
> **Data:** 2026-12-02
> **Branch prevista:** `codex/design-colaboradores-editoriais`
> **Aprovação:** concedida pelo utilizador em 2026-12-02 (`APROVADO: plans/141-colaboradores-editoriais-cinco-mais-imran.md`)
> **Base:** `main` local em `13c5b8d`, ainda não publicado

## Objectivo

Redesenhar apenas a área expansível dos colaboradores na secção `Our Team`: cinco perfis sem fotografia na mesma fila em computador e o perfil de Imran numa área separada, com o retrato real em moldura fina coerente com a identidade O+A.

## Contexto e estado actual

- A captura fornecida mostra cinco monogramas grandes em espaços de retrato, enquanto só Imran tem fotografia. A grelha actual distribui seis perfis por seis colunas e duplica as etiquetas `Our team` / `Our collaborators`.
- O utilizador escolheu a direcção A da revisão editorial e esclareceu que deseja os cinco colegas sem fotografia numa fila e Imran separado.
- Os cinco colegas continuam com `image: null`; o JPEG/WebP autorizado de Imran já está no projecto. Os retratos da direcção conjunta pertencem a outro bloco.
- `TeamSection.tsx` contém a lista e a expansão, `TeamMember.tsx` apresenta os resumos, `TeamAvatar.tsx` gere a imagem e as iniciais, e `team.css` define a grelha e a apresentação.
- Existe uma alteração local não cometida em `plans/135-slideshow-autoplay-sem-playback.md`, fora deste âmbito; deve ser preservada.

## Âmbito incluído

1. Apresentar os cinco perfis sem fotografia como entradas tipográficas de largura igual numa fila a partir de 1200 px: número discreto `01`–`05`, nome, cargo e acção `Ver perfil`, sem palco vazio de retrato.
2. Colocar Imran na mesma lista semântica de seis pessoas, mas numa linha editorial separada abaixo: fotografia 4:5 em cor, moldura fina com o acento existente e texto alinhado ao retrato. Evitar cartão pesado, sombra e destaque que sugira cargo superior.
3. Reduzir o cabeçalho expansível à etiqueta existente `Os nossos colaboradores` / `Our collaborators`, removendo a etiqueta duplicada e as chaves que deixarem de ter uso.
4. Usar a grelha responsiva existente como base: cinco colunas no computador largo, duas ou três em tablet conforme a largura e uma coluna no telemóvel; a linha de Imran passa para composição vertical no telemóvel.
5. Ajustar espaçamentos e estados de foco/hover para que o conjunto tenha ritmo editorial e o retrato não provoque um grande vazio ou desalinhamento.
6. Actualizar este plano, `PROJECT_MAP.md` e `plans/README.md` com a decisão e as verificações.

## Fora do âmbito

- Inventar ou acrescentar fotografias aos cinco colegas sem imagem.
- Alterar os retratos de Osvaldo e Artur, os seus perfis, nomes, cargos ou a ordem da equipa.
- Alterar conteúdo fora da área expansível, dependências, dados de equipa, back-end ou publicação.
- Integrar automaticamente esta branch em `main` ou fazer push para `origin/main`.

## Ficheiros previstos

- `src/components/home/TeamSection.tsx` — cabeçalho e disposição semântica dos seis colaboradores.
- `src/components/home/TeamMember.tsx` — variantes textuais e do retrato na lista, mantendo a abertura do perfil.
- `src/components/home/team.css` — grelha, moldura fina, tipografia e responsividade.
- `src/locales/pt.ts`, `src/locales/en.ts` — etiqueta única, se necessário, sem duplicação de texto.
- `PROJECT_MAP.md`, `plans/README.md`, este plano — registo da alteração.

## Etapas

1. Após aprovação expressa, criar a branch prevista a partir do estado actual, preservando a alteração local do Plano 135.
2. Implementar o cabeçalho único, os cinco resumos tipográficos e a composição separada de Imran com moldura fina.
3. Rever PT/EN em 375, 768, 1200 e 1440 px, incluindo a faixa expandida e o painel de perfil.
4. Executar lint, build, testes e revisão do diff; registar resultados e criar commit atómico sem incluir o Plano 135.

## Riscos e salvaguardas

- **Imran separado pode parecer hierarquicamente superior:** manter o mesmo tamanho de nome, cargo e acção; a fotografia é a única diferença de conteúdo autorizada.
- **Cinco colunas podem comprimir nomes longos:** permitir quebra natural, verificar 1200 e 1440 px; usar menos colunas antes de 1200 px.
- **Moldura sobre fotografia escura:** usar traço fino do acento existente e contraste discreto, sem cortar o rosto; verificar o recorte 4:5 em todas as larguras.
- **Acessibilidade:** preservar a lista de seis, o botão de perfil, foco visível, alvos de toque adequados, fecho por `Escape` e movimento reduzido.

## Critérios de aceitação

- Os cinco colegas sem fotografia aparecem na mesma fila a partir de 1200 px, sem grandes espaços de imagem nem avatares fictícios.
- Imran aparece abaixo em área separada com o retrato fornecido, em cor e numa moldura fina; o mesmo perfil continua acessível.
- Em tablet e telemóvel, a leitura e a ordem dos seis perfis permanecem claras, sem corte de nomes, fotografia ou botões e sem deslocação horizontal.
- Há apenas uma etiqueta de colaboradores em PT e EN; cores e tipografia seguem o sistema O+A.
- Teclado, foco, abertura e fecho do painel continuam operacionais.

## Verificações

- `npm run lint`, `npm run build`, `npm test`, `git diff --check`.
- Inspecção visual a 375, 768, 1200 e 1440 px em PT e EN; verificar retrato, nomes longos, alinhamento, navegação por teclado e ausência de erros na consola.
- Confirmar que a alteração preexistente do Plano 135 não integra o commit.

## Registo de decisões e desvios

- 2026-12-02: plano proposto após escolha da direcção A e esclarecimento de que os cinco colegas sem fotografia ficam numa fila, com Imran separado. A moldura aplica-se ao retrato real de Imran nesta área.
- 2026-12-02: aprovação expressa recebida; criada a branch `codex/design-colaboradores-editoriais` a partir da branch candidata anterior, no mesmo commit de `main` local. A alteração preexistente do Plano 135 será preservada fora do commit.
- 2026-12-02: mantida uma única lista semântica de seis pessoas. A numeração 01–05 é decorativa; o retrato de Imran ocupa uma linha completa com moldura de 1 px na cor terracota do sistema de design. Nenhuma nova dependência ou alteração de dados.
- 2026-12-02: não houve desvios materiais de âmbito. A inspeção visual confirmou a grelha a 375, 768, 1200 e 1440 px em PT e EN, com cinco perfis na mesma fila a partir de 1200 px e Imran separado. O perfil de Imran abriu e fechou com `Escape`, devolvendo o foco ao botão.

## Resultado

- Concluído o cabeçalho único, os cinco perfis tipográficos e a linha separada de Imran com retrato em cor e moldura fina. A ordem, os cargos e as acções de perfil foram preservados.
- `npm run lint`: passou. `npm run build`: passou, 64 rotas geradas. `npm test`: 49 testes passaram. `git diff --check`: passou.
- Verificação visual em PT e EN nas larguras 375, 768, 1200 e 1440 px: sem deslocação horizontal; retrato carregado e sem corte do rosto; nomes, cargos e acções legíveis. Na largura de 768 px os cinco perfis distribuem-se em 2+2+1, seguidos de Imran.
- A ferramenta de inspecção visual não expôs um histórico da consola; essa verificação ficou por confirmar. As interacções e a navegação testadas funcionaram sem falhas visíveis.
- Avisos preexistentes da execução: dados do Browserslist desactualizados; bundle JavaScript acima de 500 kB; avisos de porta WebSocket 24678 em uso durante os testes. Nenhum falhou a compilação ou os testes.
- A alteração local preexistente do Plano 135 ficou fora deste trabalho.
