# 🧩 Task 040 — Nome privado não entra no repositório público

- Status: in-progress
- Type: chore
- Assignee: Sidarta Veloso

## Description

Este repositório é público, e textos de task chegaram a citar contexto privado, tirado à mão
depois. O padrão "Vedação de nomes" do `@devix-tecnologia/padroes` recusa esses nomes no commit e
no CI a partir de uma lista que fica fora do repositório. Aqui ele não está aplicado: o husky
está instalado, mas não há `pre-commit` nem `commit-msg`, e o CI não confere nada.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [ ] `@devix-tecnologia/padroes` como dependência de desenvolvimento
- [ ] Ganchos `pre-commit` (`--stage`) e `commit-msg` (`--mensagem`) pelo husky
- [ ] Job de CI com `--ci`, lendo o segredo `NOMES_VEDADOS`, em push e PR para develop e main
- [ ] Prova num clone descartável, com lista falsa: nome no arquivo recusa, nome na mensagem
      recusa, commit limpo passa; e o gancho roda numa worktree
- [ ] Contar os achados de hoje com `--ci`, sem limpar nem permitir
- [ ] Uma linha no README dizendo que a regra existe

## Notes

- Pedido de Sidarta em 29/12/2026: verificar se a vedação está aplicada, para o erro não se
  repetir.
- A lista nunca é lida, exibida nem copiada; os testes usam uma lista falsa pela variável
  `NOMES_VEDADOS`.
