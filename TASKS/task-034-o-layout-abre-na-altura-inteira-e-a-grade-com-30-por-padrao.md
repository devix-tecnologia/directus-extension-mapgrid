# 🧩 Task 034 — O layout abre na altura inteira e a grade com 30% por padrão

- Status: done
- Type: fix
- Assignee: Sidarta Veloso

## Description

Visto numa instalação com Directus 11.15.4 (mapgrid 2.1.1) em 28/12/2026, num marcador global do
layout MapGrid: ao abrir o marcador, o conjunto fica com uns 410 px
numa janela de mais de 1000 px, com o mapa numa faixa de uns 130 px e a grade vazia abaixo.
Arrastar a divisória faz o layout ocupar a altura toda; gravar o marcador com a divisória no
lugar não resolve, e ao reabrir volta a abrir errado. Além disso, a proporção padrão passa a ser
grade com uns 30% da altura e mapa com o resto.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [x] Reproduzir numa stack de teste com Directus 11.15.4 e dizer em quais casos acontece
- [x] Achar a causa
- [x] Prova: `tests/e2e/mapgrid-height.spec.ts` (7 testes) e o caso de montagem em
      `MapgridLayout.test.ts`; com o build de antes, os 7 do e2e falham no 11.15.4
- [x] A altura do layout é toda a altura disponível abaixo de onde ele começa, sem depender de
      uma medida única
- [x] O padrão passa a ser mapa com 70% e grade com 30%, quando o preset não traz `mapShare`
- [x] Publicar — a pedido de Sidarta: altura e proporção na 2.2.0 (29/12/2026); margem, foto do
      cartão e prefixo e sufixo dos valores na 2.2.1 (30/12/2026)

## Notes

- Reprodução em 28/12/2026, Directus 11.15.4 (pacote `directus@11.15.4` do npm, SQLite, na
  própria máquina) com o build do topo de `develop`: acontece em todos os casos — grade vazia
  ou com registros, marcador global aberto pela URL, recarregado, ou trocado pela navegação,
  barra lateral aberta ou recolhida. Numa janela de 1050 px o layout ficava com 752 px, e 238 a
  276 px em branco embaixo. No Directus 11.17.4 não acontece.
- Causa: o `fitHeight` mede o topo do layout uma vez, no `onMounted`. No 11.15.4 a casca do app
  (`.sp-root`, os painéis divididos) é montada com a navegação empilhada acima do conteúdo e só
  um quadro depois põe os painéis lado a lado. O topo medido sai maior pela altura da navegação
  (298 em vez de 60), e a altura gravada fica curta por esse tanto: quanto mais coleções e
  marcadores na navegação, mais curto o layout — por isso os 410 px daquela instalação. Arrastar a
  divisória corrigia porque `commitShare` dispara um `resize` da janela, que mede de novo; não é
  a opção gravada, e por isso salvar o marcador não resolvia.
- Correção: o serviço `available-height` calcula a altura e observa, com `ResizeObserver`, os
  ancestrais do layout; a cada mudança de tamanho deles a altura é medida de novo. A medida
  continua, em vez de `height: 100%` no CSS: no 11.15.4 o contêiner tem altura definida
  (`block-size: calc(100% - 60px)`) e os 100% serviriam, mas a extensão declara `host ^11.0.0`
  e as versões anteriores à casca nova não foram conferidas.
- Proporção: `DEFAULT_MAP_SHARE` passa de 0,6 para 0,7 e o CSS de reserva da grade, de 40% para
  30%. Preset com `mapShare` continua respeitado (teste com 0,55); o duplo clique na divisória
  volta para 0,7.
- Prova em 28/12/2026, `tests/e2e/mapgrid-height.spec.ts` com o Chrome da máquina: no 11.15.4,
  7 falham com o build de antes e 7 passam com o de depois; no 11.17.4, só o da proporção
  falhava antes, e os 7 passam depois. `mapgrid-layout.spec.ts` passa no 11.17.4 com o build
  de depois. O canvas do mapa acompanha o painel (61+641 nos dois).
- Capturas em `TASKS/assets`, Directus 11.15.4, janela de 1600 × 1050:
  `task-034-marcador-sem-registros-antes.jpg` (build de `develop`, Directus do npm com SQLite,
  janela de 1280 × 720), `task-034-marcador-sem-registros-depois.jpg` e
  `task-034-grade-com-30-por-cento-depois.jpg` (numa máquina Linux de teste, coleção de leituras de placa:
  layout com 990 px a partir do topo 60, grade com 289).
- Prova em 28/12/2026 numa máquina Linux de teste, stack do repositório com
  `directus/directus:11.15.4` e PostGIS: `mapgrid-height.spec.ts` (7), `mapgrid-split.spec.ts`
  (2, com o duplo clique voltando para 0,7) e `mapgrid-layout.spec.ts` passam. Na primeira
  rodada um teste de ordenação e um da grade vazia falharam por tempo, com a rede
  lenta, e passaram ao repetir.
- A branch local `fix/task-033-card-e-altura`, ainda fora de `develop`, troca o CSS de reserva
  de `.mapgrid-layout` por `block-size: 100%`, sem margem nem moldura. Ela não remove este
  defeito, porque a altura em linha do `fitHeight` vence o CSS. As duas se juntam sem conflito
  (`git merge-tree` limpo).
- Não verificado: a suíte e2e completa (rodaram 4 specs dos 20) e aquela instalação com a versão nova.

## Margem em volta dos painéis (29/12/2026)

O layout ocupava a altura inteira, mas reservava 24 px à esquerda, à direita e embaixo, mais a
moldura. Saem a margem e a moldura: o mapa e a grade vão de borda a borda, como no layout de mapa do
Directus. O CSS vem do commit `4106d50`, da branch `fix/task-033-card-e-altura`; o resto daquela
branch continua fora de `develop`.

- `mapgrid-height.spec.ts` ganhou um teste das três bordas. No Directus 11.15.4 ele falha com a 2.2.0
  (24, 24 e 24) e passa com a correção (0, 0 e 0).
- Com a correção passam os 8 testes de `mapgrid-height.spec.ts` e os 2 de `mapgrid-split.spec.ts`, os
  552 + 4 de unidade, os tipos e o lint.

## A foto do cartão vem no tamanho do cartão (29/12/2026)

O cartão baixava a foto original para desenhá-la em 96 × 64. Agora pede a transformação
`system-medium-contain` do Directus (300 px de largura), que vale em qualquer configuração de
`ASSETS_TRANSFORM`; a original só é pedida ao ampliar. Se a miniatura não carregar, entra a original.
A grade já pedia a miniatura do próprio Directus (`system-small-cover`).

Com a margem e a miniatura, a suíte e2e completa passa no Directus 11.15.4: 94 de 94, numa máquina Linux de teste.

## Fechamento (31/12/2026)

Tudo o que a task pediu saiu no npm: a altura e a proporção na 2.2.0, e a margem, a foto do cartão
no tamanho dele e o prefixo e o sufixo dos valores no cartão na 2.2.1.
