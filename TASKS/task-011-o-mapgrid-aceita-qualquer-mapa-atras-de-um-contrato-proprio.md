# 🧩 Task 011 — O MapGrid aceita qualquer mapa atrás de um contrato próprio

- Status: pending
- Type: feat
- Assignee: sidartaveloso
- Priority: 800

## Description

O MapGrid hoje compõe o layout de mapa do Directus. A direção (Sidarta,
2026-09-24) é poder usar **qualquer mapa**: o do Directus, um mapa 3D de outro
projeto e outros. O MapGrid é o dono da experiência — grade e mapa
sincronizados, navegação, reprodução, a `MapToolbar` — e o mapa vira peça
trocável atrás de um contrato do MapGrid, com uma implementação por mapa.

**Não é para agora.** Esta task registra a direção e a análise, para que o que
for feito antes (task-006, task-007, Fase 3 da task-010) não feche a porta.

## O que já existe no MapGrid

A semente do contrato: `IMapCenterer`
(`src/services/map-centerer/`), com uma operação (`center`/`centerItem`) e uma
implementação (`DirectusMapCenterer`, o contorno da limitação do mapa do
Directus). A decisão da `MapToolbar` na task-010 acrescenta a segunda operação
prevista, `fitAll`, e a primeira capacidade ("este mapa já tem o controle
nativo?").

## O que não havia para reaproveitar

Analisado em 2026-09-24: num projeto que já usa mais de um mapa, **não havia
contrato neutro de mapa para reaproveitar**. O contrato precisa ser desenhado, a partir do
`IMapCenterer`.

## Direção proposta

- O contrato é uma **interface TypeScript**, sem Vue e sem Directus, com dados em
  GeoJSON (`[lng, lat]`, uma ordem só).
- Operações que o MapGrid já precisa ou vai precisar: `center`/`centerItem`,
  `fitAll`, evento de clique num item, evento de câmera (o `moveend`);
  depois, o que a task-006 pedir (acompanhamento da câmera).
- **Capacidades declaradas** pela implementação, para o MapGrid decidir o que
  mostrar — a primeira é "já tem controle nativo de reenquadrar".
- Uma implementação por mapa: Directus (hoje, `DirectusMapCenterer` e
  vizinhos), um mapa 3D, os que vierem. Nomes de coisa do MapGrid não levam
  "Directus"; só a implementação leva.

## Decisões em aberto

- **Onde o contrato mora.** No MapGrid, ou num pacote compartilhado que outros
  mapas também implementem? O MapGrid é repositório separado e hoje não depende
  de nenhum outro projeto.
- Se as camadas (heatmap, hexágonos) entram no contrato ou ficam por
  implementação.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Conferir se havia contrato de mapa para reaproveitar: não havia
- [ ] Decidir onde o contrato mora (MapGrid ou pacote compartilhado)
- [ ] Desenhar a interface a partir do `IMapCenterer`, com as operações e
      capacidades que o MapGrid usa hoje
- [ ] Mover o "reenquadrar" e o clique no ponto do MapGrid para trás do contrato,
      mantendo o Directus como única implementação
- [ ] Segunda implementação (um mapa 3D), que é a prova de que o contrato serve

## Notes
- A decisão da `MapToolbar` que originou esta task está na task-010, seção
  "A `MapToolbar` é do MapGrid".
- O `taskin new` que criou esta task rebaseou a branch corrente sobre o
  `origin/develop` antes de comitar, achatando os merge commits; o histórico foi
  restaurado à mão.
