# 🧩 Task 040 — Nome privado não entra no repositório público

- Status: done
- Type: chore
- Assignee: Sidarta Veloso

## Description

Este repositório é público, e textos de task chegaram a citar contexto privado, tirado à mão
depois. O padrão "Vedação de nomes" do `@devix-tecnologia/padroes` recusa esses nomes no commit e
no CI a partir de uma lista que fica fora do repositório. Aqui ele não está aplicado: o husky
está instalado, mas não há `pre-commit` nem `commit-msg`, e o CI não confere nada.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [x] `@devix-tecnologia/padroes` (0.6.0) como dependência de desenvolvimento
- [x] Ganchos `pre-commit` (`--stage`) e `commit-msg` (`--mensagem`) pelo husky
- [x] Job de CI com `--ci`, lendo o segredo `NOMES_VEDADOS`, em push e PR para develop e main
- [x] Prova num clone descartável, com lista falsa: nome no arquivo recusa, nome na mensagem
      recusa, commit limpo passa; e o gancho roda numa worktree
- [x] Contar os achados de hoje com `--ci`, sem limpar nem permitir
- [x] Uma linha no README dizendo que a regra existe
- [ ] Criar o segredo `NOMES_VEDADOS` no GitHub — com Sidarta
- [ ] Limpar ou permitir os achados antigos — decisão de Sidarta

## Notes

- Pedido de Sidarta em 29/12/2026: verificar se a vedação está aplicada, para o erro não se
  repetir.
- A lista nunca é lida, exibida nem copiada; os testes usam uma lista falsa pela variável
  `NOMES_VEDADOS`.
- Husky, e não lefthook: o repositório já tem o husky no `prepare`; bastaram dois arquivos em
  `.husky`.
- O gancho usa o `padroes` do `node_modules` e, sem ele, cai no `npx -y`: uma worktree que não
  rodou `pnpm install` não fica sem conferência por falta do pacote.
- Workflow novo (`verify.yml`), separado do `release.yml`, que só roda para a `main`. Actions
  fixadas por SHA e checkout sem credencial persistida, como pede o padrão.
- Prova em 29/12/2026, num clone descartável com `NOMES_VEDADOS` de mentira: commit com o nome
  no arquivo recusado pelo `pre-commit`, commit com o nome só na mensagem recusado pelo
  `commit-msg`, commit limpo aceito. A saída mostra arquivo, linha e identificador.
- Worktree: o husky grava `core.hooksPath` como `.husky/_`, relativo, e essa pasta é gerada pelo
  `pnpm install`. Numa worktree nova, sem instalar, a pasta não existe e o git **não roda gancho
  nenhum, sem avisar** (conferido: o commit com o nome passou). Com o `core.hooksPath` da
  worktree apontando para o `.husky/_` do checkout principal, os três casos se comportam como no
  clone. Enquanto os ganchos não estiverem no checkout principal, quem trabalha numa worktree
  precisa rodar `pnpm install` nela. O CI é a rede para o que escapar.
- Sem lista, o `--ci` sai com 0 e diz "vedação de nomes pulada: o segredo NOMES_VEDADOS não está
  definido neste CI".
- Achados de hoje com a lista da máquina (`--ci`): 44, em 24 arquivos, de 3 identificadores
  (`0417a0c6` com 38, `0315771b` com 3, `3eb89cb7` com 3). Por pasta: `TASKS/` 34 em 14
  arquivos, `.sandcastle/` 5, `tests/` 3, `scripts/` 1, `dev-docs/` 1. Nenhum em `src/` nem no
  README. O `--historico` conta 41 commits, somadas todas as branches locais. Com o segredo
  criado, o job reprova até isso ser decidido.
- Limite: a vedação só pega o que está na lista. Termo privado que não está nela continua
  dependendo de conferência à mão.

