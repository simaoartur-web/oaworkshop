# Plano 142 — DM-01.1: refinamento editorial da secção Our Team

> **Estado:** CONCLUÍDO
> **Data:** 2026-12-02
> **Branch prevista:** `codex/dm-01-1-our-team-refinement`
> **Aprovação:** concedida pelo utilizador em 2026-12-02 (`APROVADO: plans/142-dm-01-1-refinamento-editorial-our-team.md`)
> **Base candidata:** commit `569d5de` da branch `codex/design-colaboradores-editoriais`; confirmar SHA e estado antes de executar

## Objectivo

Refinar exclusivamente a apresentação da secção `Our Team` a partir da composição do protótipo fornecido: dois cards horizontais equilibrados para a direcção conjunta e seis cards editoriais de colaboradores, com quatro na primeira fila e Neide e Imran na segunda. Preservar os conteúdos e recursos actuais, o fundo e o menu do website.

## Contexto e estado actual

- O Plano 141 está concluído: cinco colaboradores sem fotografia aparecem em fila a partir de 1200 px e Imran ocupa uma linha própria. Esta nova direcção substitui **apenas essa composição**, após aprovação, pela grelha de quatro colunas pedida no briefing DM-01.1.
- `TeamSection.tsx` mantém dois directores sempre visíveis, seis colaboradores numa lista semântica expansível e o `TeamProfilePanel`. `TeamMember.tsx`, `TeamAvatar.tsx` e `team.css` controlam os perfis. `src/data/team.ts` define a ordem, as imagens autorizadas e as ligações; todos os `links` actuais estão vazios.
- Os cards dos directores já têm composição horizontal a partir de 640 px, mas perdem o contorno no desktop. Os colaboradores sem fotografia são entradas tipográficas com regra superior; Imran é um retrato separado.
- O protótipo é referência de proporção, hierarquia, contornos e organização. O seu menu, fundo, retrato de Artur, textos exemplificativos e ícones sociais não são recursos autorizados para implementação.
- Não foi encontrada documentação DM-00 em `docs/` ou `plans/`; a identidade aplicável permanece em `docs/DESIGN_SYSTEM.md` e nos recursos existentes.
- Existe uma alteração local prévia em `plans/135-slideshow-autoplay-sem-playback.md`. Deve permanecer intacta e fora dos commits deste plano.

## Direcção de design e justificação

1. **Direcção conjunta:** dois cards de igual largura, com fotografia à esquerda e informação à direita em computador. Um contorno fino e uma superfície escura discreta agrupam cada pessoa sem competir com os retratos. A tipografia existente conserva a hierarquia entre nome, cargo e qualificações. A altura resulta do conteúdo, sem corte. A igualdade de grelha e de tratamento transmite liderança partilhada.
2. **Colaboradores:** quatro cards uniformes na primeira fila, seguidos de Neide e Imran numa segunda fila centrada no mesmo ritmo de colunas, sem cards de preenchimento. Os cinco perfis sem fotografia usam número, nome, cargo e botão; Imran conserva a fotografia actual dentro de um card da mesma família visual. Esta repetição melhora a leitura e reduz a hierarquia excessiva criada pela linha isolada anterior.
3. **Identidade O+A:** aproveitar `container-custom`, Outfit, Playfair Display, fundo actual e terracota existente. Usar contornos subtis, espaço interno consistente e feedback breve de hover/foco. O sistema de design recomenda estrutura, alinhamento e espaço antes de efeitos; por isso, evitar glow, sombras pesadas, novos gradientes e cores novas.
4. **Conteúdo:** conservar o título, a introdução, o manifesto, todos os nomes, cargos e qualificações tal como existem em PT/EN. O protótipo não autoriza a sua substituição nem a inclusão de redes sociais fictícias.

## Âmbito incluído

1. Ajustar a apresentação dos dois directores em `TeamMember.tsx` e `team.css`: cards equivalentes, retratos existentes à esquerda no desktop, contorno fino, texto à direita, separador e `Ver perfil` / `View profile`. Preservar integralmente as qualificações e a abertura do perfil.
2. Refinar visualmente o botão de expansão, mantendo rótulos, estado inicial recolhido, `aria-expanded`, direcção da seta, transição, teclado e movimento reduzido.
3. Converter os seis resumos de colaboradores em cards editoriais: quatro colunas a partir de 1280 px, primeira fila Mivas–Edson–Letícia–Maxime, segunda fila Neide–Imran centrada; sem espaços preenchidos artificialmente. Conservar a lista semântica e a ordem de leitura.
4. Em tablet, usar duas colunas quando couberem nomes e acções; em telemóvel, testar duas colunas nas larguras que as suportarem e passar a uma coluna nos ecrãs estreitos. O breakpoint final será determinado pela legibilidade real entre 360 e 430 px, sem comprimir tipografia.
5. Integrar Imran na segunda fila com o retrato existente e composição interna responsiva; manter a sua importância institucional equivalente à dos outros colaboradores.
6. Ajustar apenas CSS local, classes e marcação necessárias à secção. Preservar `TeamProfilePanel` e os dados, imagens, traduções e interacções actuais, salvo correcção estritamente necessária dentro do âmbito.
7. Actualizar este plano, `PROJECT_MAP.md` e `plans/README.md` durante a execução e registar a verificação final.

## Fora do âmbito e elementos protegidos

- Menu, navegação móvel, logótipo, dimensões e comportamento do cabeçalho.
- Fundo arquitectónico actual, transições entre secções e ambiente visual global; não importar imagens do protótipo.
- Ficheiros das fotografias de Osvaldo, Artur e Imran; sem geração, retoque ou reconstrução de rostos. Só são admissíveis ajustes de apresentação como `object-fit`, `object-position` e dimensões, após verificação do enquadramento.
- Nomes, cargos, qualificações, biografias, ordem e número de pessoas; sem redes sociais não confirmadas. Não copiar os textos exemplificativos do protótipo.
- Outras secções, SEO, rotas, slideshow, rodapé, SaaS interno, dependências, back-end e publicação.
- Integração em `main`, push e deploy; exigem decisão separada após validação e declaração de branch canónica.

## Ficheiros previstos

- `src/components/home/TeamSection.tsx` — classes e disposição dos membros na lista expansível, preservando o estado interactivo.
- `src/components/home/TeamMember.tsx` — anatomia dos cards de direcção e colaboradores, sem alterar dados ou textos.
- `src/components/home/team.css` — grelhas, contornos, espaços, retratos e estados responsivos; manter os selectores do fundo actual sem alterações.
- `PROJECT_MAP.md`, `plans/README.md` e este plano — responsabilidades, estado, decisões e verificações.
- `TeamAvatar.tsx` e `TeamProfilePanel.tsx` são consumidores a verificar, sem alteração prevista. `src/data/team.ts`, `src/locales/pt.ts` e `src/locales/en.ts` permanecem fontes de verdade protegidas.

## Etapas

1. Após aprovação expressa, confirmar `git status --short --branch`, criar a branch prevista a partir do candidato actual e preservar a alteração local do Plano 135 sem a incluir nos commits.
2. Registar a referência visual anterior em estados recolhido e expandido, e guardar os hashes dos três retratos existentes para comparar depois.
3. Implementar os cards da direcção e verificar conteúdo integral, equilíbrio de imagens e tratamento equivalente.
4. Implementar os seis cards de colaboradores, a grelha 4+2 e os breakpoints; refinar o botão sem mudar o seu contrato funcional.
5. Fazer QA visual real em PT e EN nas larguras 360, 375, 390, 430, 768, 1024, 1280, 1440 e 1920 px, com capturas desktop/tablet/mobile nos estados recolhido e expandido. Verificar também zoom/reflow, texto longo e movimento reduzido.
6. Confirmar teclado, foco visível, expansão/recolha, abertura e fecho de perfis, restauro de foco, contraste, ausência de overflow e continuidade com as secções adjacentes.
7. Comparar o diff e os hashes das fotografias com a base; executar `npm run lint`, `npm run build`, `npm test` e `git diff --check`; registar avisos, resultados e limitações. Fazer commit atómico apenas dos ficheiros aprovados.

## Riscos e salvaguardas

- **Qualificações extensas no card de Osvaldo:** usar altura intrínseca e pontos de quebra que preservem o texto completo; a 1024 px os cards podem empilhar mantendo a composição interna horizontal.
- **Imran num card da largura dos restantes:** ajustar a composição interna e o recorte de apresentação sem alterar o recurso; verificar especialmente 1280 px e o nome/cargo em PT e EN.
- **Duas colunas num telemóvel estreito:** adoptar uma coluna quando o espaço impedir nomes e acções legíveis; não reduzir fonte abaixo dos níveis actuais para forçar duas colunas.
- **Cartões em excesso:** contorno de baixo contraste, superfície quase transparente, sem sombra ou decoração; o conteúdo e a grelha devem continuar a dominar.
- **Regressão de conteúdo ou área protegida:** comparar nomes, cargos, qualificações, ordem, secções adjacentes, rotas, SEO e hashes dos três retratos antes e depois; o diff final deve limitar-se aos ficheiros previstos.

## Critérios de aceitação

- Direcção conjunta em dois cards horizontais lado a lado no desktop, equivalentes e sem truncagem; no telemóvel, dois cards sequenciais com composição interna legível.
- Seis colaboradores presentes na ordem actual. Desktop com quatro colunas; Mivas, Edson, Letícia e Maxime na primeira fila; Neide e Imran equilibrados na segunda, sem elementos fictícios.
- Tablet com duas colunas; telemóvel com duas quando legível e uma em largura estreita. Sem deslocação horizontal nem texto, fotografias ou acções cortados.
- Fotografias existentes de Osvaldo, Artur e Imran inalteradas; retratos enquadrados correctamente. Ausência de ícones sociais enquanto não existirem ligações aprovadas.
- Botão começa recolhido, expande/recolhe com rótulo e seta coerentes; perfil abre e fecha por teclado e devolve o foco. Foco visível, contraste e movimento reduzido preservados.
- Menu, fundo, restantes secções, SEO, rotas, slideshow, rodapé e conteúdos institucionais permanecem inalterados.

## Verificações e entrega prevista

- Matriz visual PT/EN × 360, 375, 390, 430, 768, 1024, 1280, 1440 e 1920 px; capturas reais desktop, tablet e mobile, incluindo estados recolhido e expandido.
- Comparação Before/After, checklist dos elementos protegidos, hashes de imagens, testes funcionais e de acessibilidade, consola e ausência de pedidos inesperados.
- `npm run lint`, `npm run build`, `npm test`, `git diff --check`; relatório de avisos e limitações.
- Entrega com resumo, decisões de design, ficheiros, capturas, verificações, riscos restantes, branch e SHA do commit candidato.

## Registo de decisões e desvios

- 2026-12-02: plano proposto a partir do briefing DM-01.1 e do protótipo anexado. O pedido mais recente de quatro colunas substitui a preferência de cinco perfis em fila do Plano 141 apenas para a nova intervenção, se este plano for aprovado.
- 2026-12-02: a segunda fila será centrada sem perfis de preenchimento; a solução exacta de posicionamento e o breakpoint móvel serão confirmados pelas larguras de QA antes de serem dados como concluídos.
- 2026-12-02: aprovação expressa recebida. Criada `codex/dm-01-1-our-team-refinement` a partir de `569d5de`; a alteração local anterior do Plano 135 foi preservada.
- 2026-12-02: a apresentação pedida foi resolvida apenas em `team.css`, reutilizando a marcação e a lista semântica actuais; `TeamSection.tsx`, `TeamMember.tsx`, dados, traduções e recursos não precisaram de alteração.
- 2026-12-02: desktop com quatro colunas a partir de 1280 px; Neide e Imran ocupam as duas colunas centrais da segunda fila, sem perfis fictícios. A 430 px a grelha móvel usa duas colunas; a 390 px e abaixo usa uma. A direcção empilha os dois cards até 1199 px e conserva fotografia à esquerda a partir de 640 px.
- 2026-12-02: a validação de `prefers-reduced-motion` foi estática (`useReducedMotion` existente e regras CSS sem transição para os novos cards). A ferramenta de navegador não expôs simulação da preferência nem um histórico de pedidos de rede; estas duas verificações não foram afirmadas como testes dinâmicos.

## Resultado

- Os dois directores receberam cards equivalentes com contorno fino, fotografia existente, nome em Playfair Display, cargo com acento e qualificações completas. O botão de expansão usa a terracota existente. Os seis colaboradores partilham cards discretos; Imran mantém o retrato e integra a segunda fila.
- Antes/depois captados no navegador nos estados recolhido e expandido; capturas desktop, tablet e telemóvel de PT/EN guardadas fora do repositório em `C:\Users\Chronus\.codex\visualizations\2026\12\02\dm-01-1\`.
- Inspecção visual em PT e EN a 360, 375, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais reflow a 320 px: sem deslocação horizontal ou overflow dos cards; todos os três retratos carregados. O botão começa recolhido e, por teclado, abre/fecha; um perfil sem fotografia abre com monograma e fecha com `Escape`, restaurando o foco. A consola do navegador não apresentou avisos nem erros nas interacções verificadas.
- Contraste calculado: branco sobre terracota do botão, 4,9:1; cargo em laranja sobre fundo profundo, 7,05:1; texto secundário sobre fundo profundo, 9,79:1. Os controlos mantêm altura mínima de 44 px e foco visível.
- `npm run lint` passou; `npm run build` passou e gerou 64 rotas; `npm test` passou com 49 testes; `git diff --check` passou. Avisos de compilação preexistentes: base Browserslist desactualizada, uma regra CSS gerada com `--tracking-*` e bundle JavaScript de 538,70 kB. Os testes emitiram avisos de porta WebSocket 24678 ocupada, sem falhas.
- Menu, fundo, outras secções, SEO, rotas, slideshow e rodapé não constam do diff; dados, nomes, cargos e qualificações não foram modificados. Os hashes SHA-256 dos três retratos continuam a começar por `72EDB2B528F8` (Osvaldo), `0A8D0BF50D46` (Artur) e `A707E0D601E3` (Imran), iguais aos da base. A alteração preexistente do Plano 135 ficou fora do trabalho.
- Integração em `main` e publicação não realizadas.
