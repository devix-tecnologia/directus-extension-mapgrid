# 🧩 Task 037 — As dependências de desenvolvimento saem das versões com falha conhecida

- Status: in-progress
- Type: chore
- Assignee: Sidarta Veloso

## Description

O GitHub avisa de 66 vulnerabilidades na branch padrão (1 crítica, 24 altas), e o `pnpm audit`
em `develop` conta 88 (1 crítica, 33 altas). Nenhuma está no que o pacote publica:
`pnpm audit --prod` não acha nada. Todas entram por ferramenta de desenvolvimento, e quase todas
pelo `@directus/extensions-sdk` 16, que fixa versões antigas de vite, rollup, axios e outras.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [x] Medir: o que a auditoria aponta, por onde cada pacote entra, e se algo chega a quem instala
- [ ] Atualizar as dependências diretas que trazem as versões com falha
- [ ] Fixar por `overrides` o que sobrar em dependência indireta sem versão nova de quem a traz
- [ ] Build, testes, lint e typecheck depois da atualização
- [ ] Conferir o pacote gerado num Directus real

## Notes

- Pedido de Sidarta em 29/12/2026, depois do aviso do GitHub no push de `develop`.
- A sessão "Versão do map grid no Marketplace" (21/12/2026) já tinha baixado a contagem de 195
  para 81 (`ce062e1`); nenhuma worktree ou branch tinha correção além dessa.
- Entrada de cada pacote, em 29/12/2026: `@directus/extensions-sdk` 16.0.2 (vite 7.1.3, rollup
  4.46.2, axios 1.11.0, joi, js-yaml, nanoid, lodash-es, zod 4.0.14, serialize-javascript,
  unhead, css-what, domutils, semver); `happy-dom` 20.14.6; `@vue/test-utils` (glob, minimatch,
  pelo js-beautify); `taskin` 4 (zod 3).
