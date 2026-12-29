# 🧩 Task 041 — As menções antigas a nomes privados saem do repositório

- Status: in-progress
- Type: chore
- Assignee: Sidarta Veloso

## Description

A vedação de nomes (task-040) acha 44 menções antigas em 24 arquivos. Com o segredo criado, o
job de CI reprova até elas saírem. Sidarta viu a lista e autorizou a limpeza em 29/12/2026.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [ ] Tasks 008, 010, 013, 019, 020, 022, 029, 030, 031 e 032: termo neutro no lugar do nome,
      e sai o que identifica o projeto mesmo sem ele
- [ ] Task 025: título e arquivo renomeados, referências corrigidas
- [ ] Task 011: sai a análise do outro projeto; fica a conclusão que serve ao MapGrid
- [ ] `.sandcastle`, `tests` e `scripts`: só comentários, sem mudar comportamento
- [ ] Permitir, com diretiva e motivo, o endereço público da demonstração (task 028) e o
      crédito à origem do padrão de módulos (task 017 e `dev-docs/padroes`)
- [ ] `padroes nomes-vedados --ci` sai com 0; lint, typecheck e testes passam

## Notes

- O histórico não é reescrito: o que já foi enviado continua nos commits antigos.
