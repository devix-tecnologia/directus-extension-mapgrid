# 🧩 Task 034 — O layout abre na altura inteira e a grade com 30% por padrão

- Status: in-progress
- Type: fix
- Assignee: Sidarta Veloso

## Description

Visto no Geohub da SESP (mapgrid 2.1.1, Directus 11.15.4) em 28/12/2026, num marcador global do
layout MapGrid sobre `geobox_leitura_placa`: ao abrir o marcador, o conjunto fica com uns 410 px
numa janela de mais de 1000 px, com o mapa numa faixa de uns 130 px e a grade vazia abaixo.
Arrastar a divisória faz o layout ocupar a altura toda; gravar o marcador com a divisória no
lugar não resolve, e ao reabrir volta a abrir errado. Além disso, a proporção padrão passa a ser
grade com uns 30% da altura e mapa com o resto.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [ ] Reproduzir numa stack de teste com Directus 11.15.4 e dizer em quais casos acontece
- [ ] Achar a causa
- [ ] Prova: teste que falha antes e passa depois
- [ ] A altura do layout é toda a altura disponível abaixo de onde ele começa, sem depender de
      uma medida única
- [ ] O padrão passa a ser mapa com 70% e grade com 30%, quando o preset não traz `mapShare`
- [ ] Publicar e passar o número da versão ao Geohub — a pedido de Sidarta

## Notes
