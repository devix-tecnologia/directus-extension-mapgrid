# 🧩 Task 039 — A apresentação guiada tem um roteiro para usar e outro para ajustar

- Status: done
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

- [x] Avaliar o `GuidedTour` do Storytype: usar o componente ou trazer as ideias
- [x] Roteiro "Usar": o atual, revisto
- [x] Roteiro "Ajustar": onde ficam as opções de layout, o cartão e o campo da foto, coluna
      pelo +, linhas do cartão, rastro e rotas, mapa base, proporção e salvar como marcador
- [x] Recurso desligado deixa de ser pulado em silêncio: um passo diz o que ele faz e onde ligar;
      sem permissão de leitura, diz isso sem citar o nome do campo
- [x] Os textos não citam campo que a coleção não tem
- [x] O ? deixa escolher entre os dois roteiros; a primeira visita abre só o "Usar"
- [x] Teste que falha quando a tela muda e um alvo do roteiro some
- [x] Textos em en-US e pt-BR, stories, testes de unidade e e2e, README

## Notes

- Pedido de Sidarta em 29/12/2026: "Lembra de
  programar seguindo o padrão que a gente tem no próprio componente. E melhora esse wizard
  também depois."
- Referência apontada: `GuidedTour` do Storytype
  (`storytype/packages/components/src/components/organisms/guided-tour`).

## Decisões

- **Storytype: as ideias, não o componente.** O `GuidedTour` de lá depende do Quasar, navega
  entre telas e pesa no pacote; a extensão roda dentro do Directus, numa tela só, e o balão já
  usa os componentes do app. Vieram dele: roteiro por tipo de pessoa, alvo com alternativas
  (`anchors`, na ordem), passo sem alvo no centro da tela e a conferência de alvos ausentes
  (`OnboardingTour.missing`).
- **Cada passo diz o que fazer quando o alvo falta** (`whenMissing`): `explain` mostra o balão no
  centro, com o que o recurso faz e onde se liga; `skip` fica para o que não tem o que explicar
  (sentido, mapa base, alça).
- **O roteiro "Ajustar" aparece para quem tem a barra lateral do app** (`#sidebar`), que é onde o
  Directus põe as opções de layout. Não abrimos a barra pelo roteiro: o passo aponta para ela e,
  se estiver fechada, diz como abrir.
- **Os balões citam os rótulos reais das opções** (passados como parâmetros das mensagens), para
  que o texto mande a pessoa para o nome que está na tela, nos dois idiomas.
- **Falta de leitura**: quando a foto ou uma linha do cartão ficou de fora por permissão (task
  038), o passo do cartão acrescenta uma frase dizendo isso, sem nome de campo.
- **O roteiro espera os registros chegarem** antes de pôr um em foco: pedido com a página ainda
  carregando, ele abria sem cartão. Apareceu no e2e, não em uso.

## Correção do passo "Salvar como marcador"

O texto dizia que o ícone ao lado do título guarda "para você ou para todos". Em 28/12/2026, numa
instalação com Directus 11.15.4, um administrador viu que não: o ícone só cria marcador
pessoal. Conferido na stack 11.15.4, como administrador e como perfil restrito, com o mesmo
resultado nos dois:

- sem marcador aberto, o ícone abre "Criar marcador", que pede nome, ícone e cor, sem escolha de
  escopo; o marcador nasce com o usuário de quem criou;
- dentro de um marcador pessoal alterado, o ícone vira "Atualizar Favorito" e grava a mudança;
- dentro de um marcador global alterado, o ícone continua "Criar marcador" (outro, pessoal), com
  "Redefinir Favoritos" ao lado; o global não muda no banco.

O texto passou a dizer isso, e que compartilhar com todos é do administrador, em Configurações ›
Favoritos, trocando o escopo. O passo das opções deixou de dizer "salve como marcador para
compartilhar". Não conferido na stack: a tela de Configurações › Favoritos (o caminho é o que
foi usado naquela instalação).

## Verificação

- Unidade: 551 + 4 passam; lint e typecheck limpos; build e `build-storybook` passam.
- e2e no Directus 11.15.4 com PostGIS, com o pacote do `pnpm pack`: `mapgrid-tour` 7 de 7
  (os dois roteiros, o cartão desligado explicado, e "todo passo ainda tem para onde apontar"
  nos dois roteiros); `mapgrid-card-permissions` 3 de 3.
- `check:stories`: 33 de 34 entradas sem mensagem no console; a restante é um 404 de recurso na
  página de docs do `DeleteAction`, que esta task não tocou. Não comparado com a develop.
- Não verificado: a suíte e2e inteira; Directus 10 (sem `#sidebar`, o "Ajustar" não é oferecido,
  por desenho, mas não foi aberto lá); o texto do rótulo "Opções de Layout" é nosso
  (`tourLayoutOptions`), não lido do Directus, e pode divergir noutro idioma do app.

## Capturas

- `assets/task-039-escolha-do-roteiro.jpg`, `assets/task-039-roteiro-usar.jpg`,
  `assets/task-039-roteiro-ajustar-opcoes.jpg`, `assets/task-039-roteiro-ajustar-foto.jpg`
- `assets/task-039-perfil-restrito-roteiro-card.jpg`
- Da task 038, com os dois usuários: `assets/task-038-administrador.jpg`,
  `assets/task-038-perfil-restrito.jpg`

