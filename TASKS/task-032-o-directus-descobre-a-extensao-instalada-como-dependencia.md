# 🧩 Task 032 — O Directus descobre a extensão instalada como dependência

- Status: pending
- Type: fix
- Assignee: Sidarta Veloso

## Description
Instalado por pnpm add (dependência do /directus/package.json), o pacote não é carregado: o Directus procura as extensões de dependência com require.resolve('<nome>/package.json'), e o exports publicado só tem ./contract, então a resolução falha com ERR_PACKAGE_PATH_NOT_EXPORTED num catch vazio. Medido em 21/12/2026 no Directus 11.15.4 com a 2.1.0, e a 2.0.1 tem o mesmo exports.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

## Notes
Add any relevant notes or links here.
