# 🧩 Task 041 — As menções antigas a nomes privados saem do repositório

- Status: done
- Type: chore
- Assignee: Sidarta Veloso

## Description

A vedação de nomes (task-040) acha 44 menções antigas em 24 arquivos. Com o segredo criado, o
job de CI reprova até elas saírem. Sidarta viu a lista e autorizou a limpeza em 29/12/2026.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [x] Tasks 008, 010, 013, 019, 020, 022, 029, 030, 031 e 032: termo neutro no lugar do nome,
      e sai o que identifica o projeto mesmo sem ele
- [x] Task 025: título e arquivo renomeados, referências corrigidas
- [x] Task 011: sai a análise do outro projeto; fica a conclusão que serve ao MapGrid
- [x] `.sandcastle`, `tests` e `scripts`: só comentários, sem mudar comportamento
- [x] Permitir, com diretiva e motivo, o endereço público da demonstração (task 028) e o
      crédito à origem do padrão de módulos (task 017 e `dev-docs/padroes`)
- [x] `padroes nomes-vedados --ci` sai com 0; lint, typecheck e testes passam

## Notes

- O histórico não é reescrito: o que já foi enviado continua nos commits antigos.
- De 44 achados para 0: 40 limpos e 4 permitidos com diretiva na própria linha (o endereço
  público da demonstração, na task 028; o crédito à origem do padrão de módulos, duas vezes na
  task 017 e uma em `dev-docs/padroes/estrutura-de-modulos.md`).
- A lista só acha os nomes que estão nela. Lendo as seções alteradas saíram também, sem nome na
  lista: o nome curto de outro sistema, caminhos e números de linha de arquivos dele, nome de
  extensão e de pacote de outro projeto, número de task de outro projeto, nome de documento
  interno, nome de servidor e de máquina, e "pela sessão de...".
- Task 011: a seção de análise do outro projeto virou "O que não havia para reaproveitar", com
  a conclusão só. Saiu a decisão em aberto sobre unificar cópias de um componente de lá, que não
  é assunto deste repositório; "onde o contrato mora" continua em aberto, sem citar ninguém.
- Task 025: o taskin deriva o nome do arquivo do título (minúsculas, sem acento, hifens). Novo
  título e arquivo: `task-025-os-pedidos-de-rastreamento-sobre-a-colecao-lpr.md`. Nenhum outro
  arquivo apontava para o nome antigo; os `assets/task-025-*` não mudam.
- Código: só comentários em `.sandcastle` (4 arquivos, mais o README de lá), `tests` (3) e
  `scripts` (1). Nenhuma linha executável mudou.
- Conferido em 29/12/2026: `padroes nomes-vedados --ci` sai com 0; lint e typecheck limpos;
  unidade 552 + 4; testes do `.sandcastle` passam.
- Não conferido: os e2e, que só mudaram em comentário.
- Depois, a pedido de Sidarta em 29/12/2026, saíram também os três créditos à origem do padrão
  de módulos: resta uma permissão, a do endereço público da demonstração (43 limpos, 1 permitido).
