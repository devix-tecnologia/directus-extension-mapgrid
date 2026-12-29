# 🧩 Task 035 — A grade vazia diz o que vai aparecer ali

- Status: done
- Type: feat
- Assignee: Sidarta Veloso

## Description

Visto no Geohub da SESP em 28/12/2026, no marcador de `geobox_leitura_placa` cujo filtro não casa
com nenhum registro até a pessoa digitar a placa: a metade de baixo do MapGrid fica em branco,
sem cabeçalho nem linha, e quem abre a tela não entende que ali é a grade. O tabular do Directus
desenha os slots `no-results` e `no-items` nesse caso, e o MapGrid não passa nenhum dos dois.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [x] Prova: `MapgridLayout.test.ts` e `tests/e2e/mapgrid-empty-grid.spec.ts`; antes, a grade
      sem registros não desenhava nada
- [x] Sem resultado para a busca ou o filtro, a grade mostra o "sem resultados" da página do
      Directus, com o botão de limpar filtros
- [x] Coleção sem nenhum registro: a grade mostra o "sem itens" da página, com o botão de criar
- [x] Os textos são os do Directus, no idioma do app; o MapGrid não tem frase própria aqui
- [x] Captura no Directus 11.15.4
- [ ] Dados de exemplo no lugar do vazio — adiado: numa tela de leitura de placas, uma linha de
      exemplo pode ser lida como leitura de verdade
- [ ] Chamar os itens pelo nome que a coleção dá a eles — adiado: o Directus não faz isso no
      vazio (diz "resultados" e "itens" em todos os idiomas), e fazer exigiria frase própria com
      concordância em cada idioma

## Notes

- Abordagem do Directus: a página da coleção entrega a todo layout os slots `no-results`
  (`no_results`, `no_results_copy` e o botão `clear_filters`), `no-items` (`item_count` com zero,
  `no_items_copy` e o botão `create_item`) e `error`, já traduzidos. O MapGrid repassa os três à
  grade, sem texto próprio. Uma primeira versão tinha componente e frases próprias em en-US e
  pt-BR; saiu por não acompanhar os demais idiomas do app.
- O tabular embutido não recebe o filtro nem a busca da página, e por isso pede o slot
  `no-items` também quando foi o filtro que não achou nada. Qual dos dois desenhar é decidido no
  MapGrid, pelos `filterUser` e `search` que o Directus entrega a todo layout.
- Prova em 28/12/2026 na `note-rf17` (máquina do Rafael, pelo Tailscale), stack do repositório
  com `directus/directus:11.15.4` e `postgis/postgis:16-3.5` (a imagem que já estava lá, em vez
  da 15-3.3 do compose), Playwright rodando do MacBook com o Chrome: os 3 testes de
  `mapgrid-empty-grid.spec.ts` passam; em pt-BR a grade mostra "Sem resultados", "Ajuste ou limpe
  os filtros de busca para ver resultados." e "Limpar filtros". Capturas em `TASKS/assets`:
  `task-035-grade-vazia-antes.jpg`, `task-034-marcador-sem-registros-depois.jpg` e
  `task-035-colecao-vazia-depois.jpg`.
- Não verificado: o Geohub com a versão nova.
