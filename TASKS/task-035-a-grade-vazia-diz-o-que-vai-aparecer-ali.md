# 🧩 Task 035 — A grade vazia diz o que vai aparecer ali

- Status: in-progress
- Type: feat
- Assignee: Sidarta Veloso

## Description

Visto no Geohub da SESP em 28/12/2026, no marcador de `geobox_leitura_placa` cujo filtro não casa
com nenhum registro até a pessoa digitar a placa: a metade de baixo do MapGrid fica em branco,
sem cabeçalho nem linha, e quem abre a tela não entende que ali é a grade. O tabular do Directus
desenha os slots `no-results` e `no-items` nesse caso, e o MapGrid não passa nenhum dos dois.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [ ] Prova: a grade sem registros não mostra nada
- [ ] Sem resultado para a busca ou o filtro, a grade diz que os registros encontrados aparecem
      ali e no mapa
- [ ] Coleção sem nenhum registro: a grade diz isso
- [ ] Textos em en-US e pt-BR, por `src/shared/messages.ts`
- [ ] Captura no Directus 11.15.4

## Notes
