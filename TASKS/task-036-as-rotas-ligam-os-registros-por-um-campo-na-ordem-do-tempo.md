# 🧩 Task 036 — As rotas ligam os registros por um campo, na ordem do tempo

- Status: pending
- Type: feat
- Assignee: Sidarta Veloso

## Description

Hoje o rastro liga os registros visitados, na ordem em que foram percorridos, e a sequência é a
do `sort` da grade: com leituras de várias placas na página, tudo vira uma linha só, e ordenar a
tabela por outra coluna muda o "próximo". Falta dizer por qual campo os registros se ligam (a
placa, o veículo, a viagem) e em que ordem, sem depender das colunas que a grade mostra.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [ ] Medir: os campos que as opções apontam (tempo, direção, imagem, linhas do card) já entram
      na consulta de itens da grade, ou só no catálogo de campos (`fieldsWithRelated`)?
- [ ] Opção "ligar por": um campo da coleção, ou a um nível de relação, como os outros seletores
      (task-030); vazio, fica como hoje, uma sequência única
- [ ] Cada valor do campo vira uma rota separada no mapa
- [ ] A ordem dentro de cada rota é a do campo de tempo (`playbackTimeField`), não a do `sort`
      da grade
- [ ] O campo de ligação e o de ordem entram sempre na consulta, mesmo fora das colunas da grade
- [ ] Decidir: a navegação (próximo, anterior, reprodução) segue a rota do registro atual ou a
      página inteira
- [ ] Textos das opções em en-US e pt-BR, por `src/shared/messages.ts`
- [ ] Testes de unidade do agrupamento e da ordem, e e2e na coleção LPR com duas placas na página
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
