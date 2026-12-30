# 🧩 Task 042 — A suíte roda também em MySQL e SQLite

- Status: pending
- Type: test
- Assignee: sidartaveloso
- Priority: 1000

## Description

O MapGrid precisa funcionar em qualquer banco que o Directus aceita. O código já segue isso: não
tem SQL nem acesso direto ao banco, e lê tudo pela API do Directus. Falta a prova, porque os
ambientes de teste e de demonstração usam só PostgreSQL com PostGIS.

O ponto a olhar primeiro é a geometria (o campo e o filtro pela área do mapa), que é onde os
bancos mais diferem.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [ ] Escolher o banco da suíte por parâmetro, com PostgreSQL como padrão
- [ ] MySQL: subir o Directus e rodar integração e e2e
- [ ] SQLite: subir o Directus e rodar integração e e2e, vendo antes se a imagem oficial traz o
      suporte espacial
- [ ] Conferir em cada banco: criar o campo de geometria, ler os pontos, filtrar pela área,
      paginar, ordenar por data e receber atualização em tempo real
- [ ] Corrigir o que falhar por causa do MapGrid, sem código específico de um banco
- [ ] Registrar no README os bancos testados e as limitações que forem do Directus
- [ ] Decidir se os outros bancos entram no CI a cada mudança ou só antes de publicar

## Notes

- Prioridade baixa, por decisão de Sidarta em 29/12/2026: não começa nesta semana e não segura
  nenhuma publicação.
- Hoje o banco está fixo em `docker-compose.test.yml` (`DB_CLIENT: 'pg'`), e o
  `tests/run-docker-tests.js` sobe os serviços da suíte.
