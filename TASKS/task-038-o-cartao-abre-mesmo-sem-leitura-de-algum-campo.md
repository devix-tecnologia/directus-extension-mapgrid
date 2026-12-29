# 🧩 Task 038 — O cartão abre mesmo sem leitura de algum campo

- Status: done
- Type: fix
- Assignee: Sidarta Veloso

## Description

Numa instalação com Directus 11.15.4 (MapGrid 2.1.1), um usuário de perfil restrito abriu um
marcador do layout e, com um registro em foco, o cartão da captura não apareceu. Na grade
dele faltam duas colunas do marcador, o que sugere falta de leitura desses campos. O cartão pede
a chave, os campos das linhas e o da foto num pedido só; se o Directus recusa um campo, o erro é
engolido e nada é desenhado. Sidarta: "aí ele não deveria exibir aquele campo".

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [x] Reproduzido no Directus 11.15.4 com dois papéis: um sem leitura de um campo do cartão,
      outro sem leitura do campo da foto e de `directus_files`. Nos dois o cartão não abria
- [x] Confirmado: o `/fields` que enche o catálogo do app só traz os campos que o usuário lê
- [x] O cartão abre com o que o usuário pode ler e omite o resto, sem linha vazia nem rótulo;
      vale para a foto e para campos de coleções relacionadas (`FieldAccess`)
- [x] Decidido: a linha composta sai inteira quando um dos campos dela não é legível. Mostrar
      só a parte legível deixaria texto solto do modelo ("km/h" sem o número)
- [x] Os outros pedidos: campo de tempo, rumo e rotas deixam de ser pedidos quando o usuário
      não os lê (antes falhavam em silêncio a cada página)
- [x] O `displayTemplate` do mapa era o caso mais grave: o mapa do Directus pede todos os campos
      do modelo, o pedido inteiro era recusado e o mapa ficava sem nenhum ponto. O modelo chega
      ao mapa sem os campos ilegíveis; o que está gravado no preset não muda
- [x] Uma falha que não é de permissão não deixa no cartão os dados do registro anterior
- [x] A foto que o Directus recusa (ou que sumiu) não deixa moldura quebrada no cartão
- [x] Testes que falham antes e passam depois, de unidade e e2e

## Notes

- Pedido de Sidarta em 29/12/2026.
- A causa naquela instalação não está confirmada: pode ser também o marcador sem `showCard`.
- Fora do escopo: o tour guiado.
- Conferido em 29/12/2026 no Directus 11.15.4 com PostGIS (stack local):
  `mapgrid-card-permissions.spec.ts` falha 2 de 3 com o pacote de antes e passa 3 de 3 com o
  novo; `mapgrid-lpr`, `mapgrid-related-fields` e `mapgrid-routes-by-field` passam. Unidade:
  538 + 4, lint e typecheck limpos.
- A causa naquela instalação continua sem confirmação. Há agora duas candidatas além do
  cartão: o `displayTemplate` do marcador com campo que o perfil não lê (mapa vazio) e o
  marcador sem `showCard`.
- A pasta de uploads da stack de teste fica em memória: reiniciar o contêiner apaga as fotos e
  o `/assets` passa a responder 403 até a coleção ser recarregada. Custou uma rodada de e2e.
- Não conferido: caminho por relação num Directus real (só unidade); relações muitos-para-
  qualquer (`item:colecao.campo`), que o `FieldAccess` trata como não legíveis.
