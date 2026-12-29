# 🧩 Task 028 — Demonstração publicada, com imagens já carregadas

- Status: in-progress
- Type: chore
- Assignee: sidartaveloso
- Priority: 880

## Description
Pedido do Sidarta: publicar a demonstração somente leitura (task-026) como
imagem Docker e pô-la no ar num CapRover
(https://mapgrid.geohub.tecnologia.vix.br), sem guardar nada entre reinícios e <!-- nomes-vedados-permitir 0417a0c6 -- endereço público da demonstração -->
subindo rápido.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] `docker/demo/Dockerfile` com dois alvos: `directus` (extensão do npm,
      fotos da carga, `ACCEPT_TERMS`) e `database` (PostGIS com o banco, PGDATA
      fora do VOLUME; só amd64, como o PostGIS)
- [x] `pnpm demo:bake`: pilha descartável, seed, banco e uploads em
      `docker/demo/build/`
- [x] Senhas do build descartáveis: o banco troca a do `directus` por
      `POSTGRES_PASSWORD` em modo single-user, antes de abrir a porta; o
      Directus troca a do admin por `ADMIN_PASSWORD` antes de atender
- [x] Nenhuma sessão na imagem: a carga apaga e o banco apaga a cada início (o
      token de uma sessão de admin numa imagem pública entrava sem senha)
- [x] O seed apaga comentários e favoritos do visitante, que o Directus 11
      concede a todo usuário do app
- [x] DemoAccess no Directus 11: política de leitura ligada ao papel
- [x] Publicado em `sidartaveloso/directus-mapgrid` e
      `sidartaveloso/directus-mapgrid-db` (2.0.0) e no ar
- [x] Fotos quebradas no ar (21/12/2026): o banco 2.0.0 foi republicado de uma
      carga e o Directus 2.0.0 ficou com os uploads de outra — nenhuma das 51
      fotos do banco estava no disco. `pnpm demo:check` compara os uploads com
      os arquivos que o banco aponta; a carga e `pnpm demo:image` param quando
      diferem, o build do Directus falha se faltar arquivo, e o seed pede cada
      foto como visitante a cada início
- [x] A carga herdava as fotos da carga anterior (a imagem que roda o bake as
      traz): saíam 103 uploads para 51 registros; agora só ficam os do banco
- [x] `pnpm demo:image <namespace> <versão> [--push]` gera as duas imagens
      juntas, com o id da carga no rótulo `br.com.devix.mapgrid.bake`; o
      Directus não tem passo a executar e sai para amd64 e arm64 sem emulação
- [x] Publicadas a 2.1.0 (carga `4ecb979f8131`) e reimplantadas
- [ ] Migrar o deploy para o devix-stack (`devix.config.ts` + receita
      one-click); hoje é `~/.config/mapgrid-demo/deploy-caprover.mjs`, fora do
      repositório
- [ ] Apagar no Docker Hub o repositório errado `sidartaveloso/directus-mapgridatest`
