# 🧩 Task 038 — O cartão abre mesmo sem leitura de algum campo

- Status: in-progress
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

- [ ] Reproduzir com um papel sem leitura de um campo do cartão, e outro sem leitura do campo
      da foto e de `directus_files`
- [ ] Confirmar que o catálogo de campos do app já reflete as permissões do usuário
- [ ] O cartão abre com o que o usuário pode ler e omite o resto, sem linha vazia nem rótulo;
      vale para a foto e para campos de coleções relacionadas
- [ ] Decidir o que fazer com a linha composta em que só parte dos campos é legível
- [ ] Conferir a mesma falha silenciosa nos outros pedidos: campo de tempo, rumo, rotas
      (task-036) e o `displayTemplate` do mapa
- [ ] Uma falha que não é de permissão não deixa no cartão os dados do registro anterior
- [ ] Teste que falha antes e passa depois

## Notes

- Pedido de Sidarta em 29/12/2026.
- A causa naquela instalação não está confirmada: pode ser também o marcador sem `showCard`.
- Fora do escopo: o tour guiado.
