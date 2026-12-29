# 🧩 Task 037 — As dependências de desenvolvimento saem das versões com falha conhecida

- Status: done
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
- [x] Atualizar as dependências diretas que trazem as versões com falha:
      `@directus/extensions-sdk` 16 → 18.1.3, `happy-dom` 20 → 21.0.4, `taskin` 4 → 5.3.2
- [x] Fixar por `overrides` (em `pnpm-workspace.yaml`) o que sobrou em dependência indireta:
      axios, css-what, domutils, glob e minimatch
- [x] Build, testes, lint, typecheck e Storybook depois da atualização
- [x] Conferir o pacote gerado num Directus real
- [ ] `unhead` 1.11.20, pelo `@directus/themes` do SDK — adiado: a correção está na 2.x, que o
      `@unhead/vue` 1.x do SDK não aceita; sai quando o SDK trocar. São as 3 que restam
      (2 moderadas, 1 baixa), só em ferramenta de build

## Notes

- Pedido de Sidarta em 29/12/2026, depois do aviso do GitHub no push de `develop`.
- A sessão "Versão do map grid no Marketplace" (21/12/2026) já tinha baixado a contagem de 195
  para 81 (`ce062e1`); nenhuma worktree ou branch tinha correção além dessa.
- Entrada de cada pacote, em 29/12/2026: `@directus/extensions-sdk` 16.0.2 (vite 7.1.3, rollup
  4.46.2, axios 1.11.0, joi, js-yaml, nanoid, lodash-es, zod 4.0.14, serialize-javascript,
  unhead, css-what, domutils, semver); `happy-dom` 20.14.6; `@vue/test-utils` (glob, minimatch,
  pelo js-beautify); `taskin` 4 (zod 3).
- Auditoria: de 88 (1 crítica, 33 altas) para 3 (2 moderadas, 1 baixa). `pnpm audit --prod`
  continua sem nada. Com o SDK 18, o build passa a usar vite 8.1.7 e rollup 4.59.0.
- Conferido em 29/12/2026: 521 + 4 testes, lint, typecheck, build e `build-storybook`; no
  Directus 11.15.4 com PostGIS (stack local), 24 de 25 e2e em cinco specs (layout, rotas por
  campo, grade vazia, altura, divisória).
- O que falhou, `mapgrid-split.spec.ts` › "dragging the handle…", falha também com o pacote
  gerado antes desta task. Eram duas corridas: o teste media a divisória antes de a linha do
  tempo chegar e empurrá-la (corrigido aqui, no teste), e em parte das execuções o `mapShare`
  arrastado não chega a ser gravado no preset (em aberto; pede task própria).
- Não conferido: suíte e2e inteira, `check:stories`, o CI com o SDK novo.
