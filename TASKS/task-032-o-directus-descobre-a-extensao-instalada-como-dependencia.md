# 🧩 Task 032 — O Directus descobre a extensão instalada como dependência

- Status: pending
- Type: fix
- Assignee: Sidarta Veloso

## Description
Instalado por pnpm add (dependência do /directus/package.json), o pacote não é carregado: o Directus procura as extensões de dependência com require.resolve('<nome>/package.json'), e o exports publicado só tem ./contract, então a resolução falha com ERR_PACKAGE_PATH_NOT_EXPORTED num catch vazio. Medido em 21/12/2026 no Directus 11.15.4 com a 2.1.0, e a 2.0.1 tem o mesmo exports.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Prova: `tests/package-exports.test.ts` empacota (`npm pack`), instala
      num projeto temporário e resolve `<nome>/package.json` pelo nome; falhava
      com `ERR_PACKAGE_PATH_NOT_EXPORTED`
- [x] `exports` passa a ter `./package.json`; o `./contract` ganha `default`,
      para resolver também por `require`, sem mudar o que o Geohub importa
- [x] Prova no `directus/directus:11.15.4` com `pnpm add`, banco SQLite, na
      sidarta-desktop: com a 2.1.0 do npm, `GET /extensions` não lista o
      pacote e o bundle do app não o cita; com o tarball corrigido, lista como
      `layout` e o log diz `Loaded extensions`
- [ ] Publicar e passar o número da versão ao Geohub
- [ ] `.` no `exports` — não foi preciso: o Directus carrega pelo caminho do
      manifesto (`directus:extension.path`), não pelo nome do pacote

## Notes
A instalação pelo Marketplace não foi testada; ela copia o pacote para a pasta
de extensões, caminho que já carregava.
