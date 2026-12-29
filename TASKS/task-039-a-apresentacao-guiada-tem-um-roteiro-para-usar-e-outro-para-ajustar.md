# 🧩 Task 039 — A apresentação guiada tem um roteiro para usar e outro para ajustar

- Status: in-progress
- Type: feat
- Assignee: Sidarta Veloso

## Description

Quem usa o layout nem sempre descobre como ligar a foto no mapa (o cartão pode estar desligado
ou sem leitura), procura no + da grade campos que a coleção não tem e não entende os recursos
que não consegue usar. A apresentação de
hoje promete campos fixos no passo dos filtros ("status, município, bairro ou endereço") e pula
sem avisar o passo cujo elemento não está na tela: sem cartão, ninguém fica sabendo que ele
existe nem onde se liga. Sidarta quer duas óticas: a de quem usa o layout e a de quem o ajusta
nas opções de layout.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->

- [ ] Avaliar o `GuidedTour` do Storytype: usar o componente ou trazer as ideias
- [ ] Roteiro "Usar": o atual, revisto
- [ ] Roteiro "Ajustar": onde ficam as opções de layout, o cartão e o campo da foto, coluna
      pelo +, linhas do cartão, rastro e rotas, mapa base, proporção e salvar como marcador
- [ ] Recurso desligado deixa de ser pulado em silêncio: um passo diz o que ele faz e onde ligar;
      sem permissão de leitura, diz isso sem citar o nome do campo
- [ ] Os textos não citam campo que a coleção não tem
- [ ] O ? deixa escolher entre os dois roteiros; a primeira visita abre só o "Usar"
- [ ] Teste que falha quando a tela muda e um alvo do roteiro some
- [ ] Textos em en-US e pt-BR, stories, testes de unidade e e2e, README

## Notes

- Pedido de Sidarta em 29/12/2026: "Lembra de
  programar seguindo o padrão que a gente tem no próprio componente. E melhora esse wizard
  também depois."
- Referência apontada: `GuidedTour` do Storytype
  (`storytype/packages/components/src/components/organisms/guided-tour`).
