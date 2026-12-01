# Plano 139 — Retrato de Imran Jafar

> **Estado:** CONCLUÍDO — aguarda declaração de branch canónica para integração
> **Data:** 2026-12-01
> **Branch prevista:** `codex/feat-retrato-imran`
> **Aprovação:** concedida pelo utilizador em 2026-12-01 (`APROVADO: plans/139-retrato-imran-jafar.md`)
> **Base:** `codex/fix-retratos-equipa` (`35906da`, Plano 138 concluído)

## Objectivo

Apresentar a fotografia fornecida pelo utilizador no lugar do monograma de Imran Jafar, tanto na faixa `Our Team` como no respectivo painel de perfil. Manter os outros cinco colaboradores sem fotografia.

## Contexto e estado actual

- O Plano 138 aprovado deixou os seis colaboradores com `image: null` e um monograma cada. A atribuição de fotografia a Imran muda essa decisão editorial e exige aprovação própria segundo `AGENTS.md` § 2.
- A imagem entregue pelo utilizador é um JPEG de 1122 × 1402 px, em proporção próxima de 4:5, sem EXIF detectado. A origem é o anexo do pedido; o pedido autoriza a sua apresentação pública como retrato de Imran.
- `TeamMember.tsx` já apresenta os colaboradores na variante `cutout`, com `object-contain`; `TeamProfilePanel.tsx` usa a mesma variante. O estilo actual aplica escala de cinzentos às imagens dessa variante, pelo que será necessário preservar a cor do novo retrato.
- Existe uma alteração preexistente em `plans/135-slideshow-autoplay-sem-playback.md`, fora deste âmbito; será preservada.

## Âmbito incluído

1. Adicionar o JPEG fornecido como `public/images/team/imran-jafar.jpg` e gerar `imran-jafar.webp` pelo pipeline Sharp já existente. Conservar a proporção e a cor, sem reconstruir ou alterar o rosto.
2. Associar apenas Imran ao WebP em `src/data/team.ts`. Manter os outros cinco colaboradores com `image: null`, os dois retratos da direcção e todos os nomes e cargos.
3. Ajustar apenas a regra de imagem da variante `cutout` em `team.css` para não converter o retrato de Imran para escala de cinzentos. Usar o palco actual de `7rem` e confirmar visualmente que o rosto fica legível sem corte; ajustar o enquadramento local apenas se a verificação o exigir.
4. Actualizar `PROJECT_MAP.md`, `plans/README.md` e este plano com a decisão e as verificações.

## Fora do âmbito

- Adicionar fotografias aos outros cinco colaboradores ou alterar os retratos de Osvaldo e Artur.
- Alterar nomes, cargos, textos PT/EN, biografias, ligações ou outras secções.
- Gerar imagem fictícia, instalar dependências, criar back-end ou integrar em `main`.

## Ficheiros previstos

- `public/images/team/imran-jafar.jpg` e `public/images/team/imran-jafar.webp` — origem fornecida e derivado optimizado.
- `src/data/team.ts` — associação da fotografia a Imran.
- `src/components/home/team.css` — preservação da cor no retrato apresentado pela variante `cutout`; eventual ajuste local mínimo de enquadramento.
- `PROJECT_MAP.md`, `plans/README.md`, este plano — registo do novo estado.

## Etapas

1. Após aprovação, criar a branch prevista a partir da branch actual, sem incluir a alteração preexistente do Plano 135.
2. Copiar o JPEG, gerar o WebP e associá-lo exclusivamente a Imran.
3. Verificar imagem, cor e enquadramento na faixa e no painel em PT e EN, nas larguras de qualidade.
4. Executar lint, build, testes e revisão do diff; registar resultados e criar commit atómico.

## Riscos e salvaguardas

- **Imagem pública de uma pessoa:** usar apenas o anexo indicado pelo utilizador e associá-lo exclusivamente ao registo de Imran. Não inferir outras identidades.
- **Fotografia demasiado pequena no palco dos colaboradores:** verificar a legibilidade do rosto a 375, 768 e 1440 px antes de concluir; ajustar somente o enquadramento de Imran se necessário.
- **Cor e fallback:** preservar as cores originais e manter o monograma automático em caso de falha de carregamento.
- **Regressões na grelha:** confirmar que os restantes cinco monogramas, nomes, botões e perfis permanecem funcionais, sem overflow.

## Critérios de aceitação

- Imran apresenta a fotografia fornecida, em cor e sem corte indevido, na faixa `Our Team` e no painel de perfil.
- Os outros cinco colaboradores continuam com um único monograma e sem fotografia.
- Os dois retratos da direcção e os conteúdos textuais permanecem.
- Perfis, teclado, foco e fecho por `Escape` continuam operacionais.
- Sem deslocação horizontal ou conteúdo cortado a 375, 768 e 1440 px em PT e EN.

## Verificações

- `npm run lint`, `npm run build`, `npm test`, `git diff --check`.
- Inspecção visual no navegador a 375, 768 e 1440 px em PT e EN; faixa expandida, painel de Imran e painel de um colaborador sem fotografia.
- Revisão do diff e confirmação de que a alteração preexistente do Plano 135 não integra o commit.

## Registo de decisões e desvios

- 2026-12-01: proposta redigida após pedido do utilizador.
- 2026-12-01: aprovação expressa recebida; criada a branch `codex/feat-retrato-imran` a partir de `codex/fix-retratos-equipa`. A alteração preexistente do Plano 135 permanece fora do âmbito.
- 2026-12-01: o JPEG fornecido foi associado exclusivamente a Imran e convertido em WebP pelo pipeline existente (63,65 KB). Retirada a regra de escala de cinzentos da variante `cutout`, para preservar a cor original na faixa e no painel.
- 2026-12-01: durante a verificação a 375 px, a etiqueta «Os nossos colaboradores» apareceu cortada no cabeçalho expansível. A regra móvel desse cabeçalho foi ajustada para duas linhas, sem alterar a grelha ou os perfis; este ajuste local satisfaz o critério aprovado de ausência de conteúdo cortado.

## Resultado

- `npm run lint`: passou sem erros após a última alteração de código.
- `npm run build`: passou após a última alteração; 64 rotas pré-renderizadas. Mantiveram-se avisos de Browserslist, CSS gerado (`--tracking-*`) e bloco JavaScript acima de 500 KB.
- `npm test`: 49/49 testes passaram. Foram impressos avisos sobre a porta WebSocket `24678` ocupada, sem falhas nos testes.
- Navegador local: PT e EN a 375, 768 e 1440 px, sem overflow horizontal; retrato de Imran carregado em cor na faixa e no painel, cinco monogramas preservados. Painel sem fotografia, fecho por `Escape`, restauro do foco e consola sem erros verificados. Etiquetas móveis completas após o ajuste.
- `git diff --check` e revisão do diff: passaram; o único aviso foi a conversão futura de LF para CRLF em `src/data/team.ts`. O JPEG copiado tem o mesmo SHA-256 do anexo original. A alteração preexistente do Plano 135 fica fora do commit.
