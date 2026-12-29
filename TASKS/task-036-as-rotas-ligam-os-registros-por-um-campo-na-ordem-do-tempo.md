# 🧩 Task 036 — As rotas ligam os registros por um campo, na ordem do tempo

- Status: done
- Type: feat
- Assignee: Sidarta Veloso

## Description

Hoje o rastro liga os registros visitados, na ordem em que foram percorridos, e a sequência é a
do `sort` da grade: com leituras de várias placas na página, tudo vira uma linha só, e ordenar a
tabela por outra coluna muda o "próximo". Falta dizer por qual campo os registros se ligam (a
placa, o veículo, a viagem) e em que ordem, sem depender das colunas que a grade mostra.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [x] Medir: os campos que as opções apontam (tempo, direção, imagem, linhas do card) já entram
      na consulta de itens da grade, ou só no catálogo de campos (`fieldsWithRelated`)?
      Só no catálogo. Os valores vêm por `FieldValues`, numa busca à parte pelas chaves da
      página, de propósito: `layoutQuery.fields` são as colunas da pessoa
- [x] Opção "ligar por" (`routeField`): um campo da coleção, ou a um nível de relação, como os
      outros seletores (task-030); vazio, fica como hoje, sem rota
- [x] Cada valor do campo vira uma rota separada no mapa, com cor própria e setas no sentido
- [x] A ordem dentro de cada rota é a do campo de tempo (`playbackTimeField`, ou a data do
      `sort` quando nenhum foi escolhido), não a do `sort` da grade
- [x] O campo de ligação e o de ordem são sempre carregados, mesmo fora das colunas da grade
- [x] Decidido: a navegação (próximo, anterior, reprodução) segue a página inteira, como hoje; a
      rota do registro atual fica em destaque e as outras recuam
- [x] Textos das opções em en-US e pt-BR, por `src/shared/messages.ts`
- [x] Testes de unidade do agrupamento e da ordem, e e2e na coleção LPR com três placas na página
- [ ] Navegar só dentro da rota do registro atual — adiado: muda o que "próximo" quer dizer na
      barra e na linha do tempo; pede decisão de Sidarta depois de ver as rotas em uso
- [ ] Campo de ordem próprio, numérico — adiado: só se aparecer coleção cuja sequência não é
      temporal; o `playbackTimeField` cobre os casos conhecidos
- [ ] Ligar por mais de um campo (placa e viagem) — adiado: um campo resolve o primeiro caso, e
      a opção pode crescer depois sem quebrar
- [ ] Rota inteira além da página carregada — adiado: pede consulta própria por grupo; a
      primeira versão liga só o que está na página e diz isso na tela

## Notes

- Pedido de Sidarta em 29/12/2026, na conversa das tasks 034 e 035.
- Estado lido no código nessa data: `ITrailPath` liga visitas consecutivas ("faithful to what
  the extension knows"); `record-sequence` diz que a ordem "is the query's order and nothing
  else"; não há agrupamento.
- A cor de cada rota sai do valor do campo (oito cores), para ser a mesma em qualquer página;
  duas rotas da mesma página podem cair em cores iguais ou vizinhas.
- Conferido em 29/12/2026 no Directus 11.15.4 com PostGIS (stack de teste local):
  `tests/e2e/mapgrid-routes-by-field.spec.ts`, 5 de 5. Unidade: 521 + 4 verdes, lint e typecheck
  limpos.
- `mapgrid-trail.spec.ts` › "joins four steps across the page turn" falha de forma intermitente
  nessa stack, também com o build anterior a esta task (2 em 4): não vem daqui.
- Não conferido: suíte e2e inteira, stories no navegador, campo de ligação por relação num
  Directus real (coberto só por unidade, pelo mesmo caminho dos outros seletores).

![Uma rota por placa](assets/task-036-rotas-por-placa.jpg)

![A rota do registro atual em destaque](assets/task-036-rota-do-registro-atual.jpg)
