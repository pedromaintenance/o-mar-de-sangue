# Catálogo de ilhas e eventos
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Fonte [catalog.json](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/laboratorio-ilhas/catalog.json), versão 2.1-live. Fórmulas preservadas literalmente; interpretação e guardas em SeaIslandRules.js. Catálogo não prova disponibilidade de cada entrada em todos os modos.

## Santuário de Deméter (demeter)
Ramos verdes crescem entre pedras banhadas pelo mar de sangue. Os sacerdotes não vendem cura: exigem que o capitão escolha o que está disposto a entregar.

Grupo: ilhas; local: Templo de Deméter; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Milagre | `G:-50,H:50` | — |
| Bênção | `G:-5,H:10` | — |
| Purificação | `G:-10,C:zero` | — |
| Destruir o templo | `H:20,C:40,FD:10` | culto |
| Saquear o templo | `G:40,C:30,FC:10` | corte |

## Altar de Dagon (daegon)
Sob cordames úmidos e ossos de peixes, os sacerdotes prometem poder aos navios que aceitem alimentar o abismo.

Grupo: ilhas; local: Templo de Dagon (Daegon nos arquivos); gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Maldição | `H:-10,D:5` | — |
| Oferenda | `G:-5,D:5` | — |
| Sacrifício | `H:-50,D:20,C:40` | culto |
| Atacar o templo | `H:-20,C:zero,FS:10` | sobreviventes |
| Assaltar o templo | `G:100,C:50,FC:10` | corte |

## Recifes Tabaxi (reef)
Navegadores tabaxi conhecem os corais como quem lê uma língua viva. Os caminhos têm custo — ou podem ser tomados pela força.

Grupo: ilhas; local: Recifes de passagem; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Contratar pilotos | `G:-5,R:18` | — |
| Comprar uma rota veloz | `G:-10,S:12` | — |
| Mergulhar por pérolas | `H:-8,G:40` | — |
| Dinamitar os corais | `G:60,H:-12,C:20,FC:10` | corte |
| Envenenar os poços | `D:12,C:30,FD:10` | culto |

## Ruínas da Costa Sul (ruin)
Paredes desabadas revelam a história de uma costa saqueada. Cada objeto recuperado contém um vestígio de quem viveu aqui.

Grupo: ilhas; local: Entreposto afogado; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Escavação controlada | `H:-8,G:40` | — |
| Decifrar os mapas | `G:-7,R:25` | — |
| Reaproveitar a muralha | `G:-15,H:28` | — |
| Pilhar o memorial | `G:70,C:25,FC:10` | corte |
| Despertar o selo enterrado | `D:14,C:35,FD:10` | culto |

## Mosteiro Tortle (monastery)
Monges tartaruga ensinam que manobra não é só virar o leme. Também sabem o preço que a guerra cobra da mente e das águas.

Grupo: ilhas; local: Mosteiro das Ilhas; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Treinar com os monges | `G:-10,T:12` | — |
| Meditação guiada | `G:-5,C:-25` | — |
| Estudar cartografia | `G:-10,R:25` | — |
| Violentar o claustro | `G:50,C:22,FC:10` | corte |
| Profanar o sino | `D:10,C:30,FD:10` | culto |

## Cemitério de Naus (wreck)
O ferro range sob o peso das águas rubras. Marinheiros mortos não podem cobrar dívidas, mas seus sobreviventes ainda podem.

Grupo: ilhas; local: Naufrágios e destroços; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Resgate submerso | `H:-5,G:36` | — |
| Comprar madeiras | `G:-12,H:25` | — |
| Honrar os afogados | `G:-5,C:-25` | — |
| Saquear os mortos | `G:80,C:25,FC:10` | corte |
| Consagrar os cascos ao abismo | `D:15,C:35,FD:10` | culto |

## Três Bandeiras na Maré (parley)
Um barco de refugiados, um emissário da Corte Feérica e devotos de Dagon reivindicam sua bandeira. Nenhum lado está disposto a oferecer amizade gratuita.

Grupo: ilhas; local: Encontro político excepcional; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Abrigar os sobreviventes | `H:15,C:-10,FS:10` | sobreviventes |
| Vender os nomes à Corte | `G:50,C:20,FC:10` | corte |
| Aceitar pólvora ritual | `H:-10,D:10,C:18,FD:10` | culto |
| Romper o bloqueio | `H:-20,C:-20,FS:15` | sobreviventes |
| Trair as três bandeiras | `G:80,C:35,FC:10` | corte |

## Refugiados sob as Velas (refugees)
Famílias da Costa Sul escondem-se no porão enquanto uma patrulha feérica procura seus nomes.

Grupo: política; local: Cemitério de Naus; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Abrigar os refugiados | `H:18,C:-8,FS:10` | sobreviventes |
| Entregar os nomes | `G:50,C:15,FC:10` | corte |
| Pedir um guia | `R:22,C:5,FS:5` | sobreviventes |
| Expulsar os fiscais | `H:-12,C:-15,FS:12` | sobreviventes |
| Assaltar o barco dos refugiados | `G:70,C:25,FC:10` | corte |

## Carga sem Bandeira (convoy)
Mercadores repartem pólvora clandestina. Um fiscal feérico aproxima-se pelo canal.

Grupo: política; local: Ruínas da Costa Sul; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Esconder a carga | `G:44,C:12,FS:5` | sobreviventes |
| Denunciar o comboio | `G:36,C:8,FC:10` | corte |
| Comprar cartas clandestinas | `G:-10,R:27` | — |
| Interceptar o fiscal | `H:-15,G:40,FS:10` | sobreviventes |
| Tomar a pólvora à força | `G:72,C:30,FC:10` | corte |

## A Liturgia Interrompida (ritual)
Cultistas kuo-toa disputam prisioneiros amarrados aos mastros. Um sacerdote exige sangue; os cativos pedem ajuda.

Grupo: política; local: Altar de Dagon; gatilho: não declarado.

| Escolha | Fórmula | Facção |
|---|---|---|
| Libertar os prisioneiros | `H:15,C:-18,FS:10` | sobreviventes |
| Roubar a pólvora ritual | `D:8,C:18,FD:8` | culto |
| Aceitar o pacto das marés | `S:14,C:22,FD:10` | culto |
| Quebrar a liturgia | `H:-20,C:zero,FS:12` | sobreviventes |
| Vender os cativos à Corte | `G:90,C:40,FC:10` | corte |

## As Testemunhas de Deméter (echo_ref_shelter)
Os refugiados chegaram ao santuário. Um escriba deseja seu testemunho para Portomonte.

Grupo: ecos; local: Santuário de Deméter; gatilho: Refugiados → Abrigar.

| Escolha | Fórmula | Facção |
|---|---|---|
| Garantir asilo | `G:-5,H:20,C:-8,FS:5` | — |
| Recolher testemunho | `R:28,C:5,FS:5` | — |
| Escoltar os refugiados | `H:-10,C:-15,FS:10` | sobreviventes |
| Confiscar os suprimentos | `G:50,C:20,FC:10` | corte |
| Queimar os registros | `G:30,C:25,FD:10` | culto |

## Nomes à Porta do Santuário (echo_ref_inform)
A lista que você vendeu está pendurada na entrada do templo. O sacerdote reconhece sua escrita.

Grupo: ecos; local: Santuário de Deméter; gatilho: Refugiados → Entregar nomes.

| Escolha | Fórmula | Facção |
|---|---|---|
| Queimar a lista | `G:-10,C:-20,FS:5` | — |
| Cobrar pela segunda lista | `G:44,C:15,FC:10` | — |
| Financiar fugas | `G:-18,C:-35,FS:10` | — |
| Prender o sacerdote | `G:40,C:25,FC:10` | corte |
| Profanar o cadastro | `D:8,C:30,FD:10` | culto |

## O Recado da Navegadora (echo_ref_pilot)
Duas cartas foram deixadas na capela: uma rota rápida e a estrada até a família da navegadora.

Grupo: ecos; local: Santuário de Deméter; gatilho: Refugiados → Pedir guia.

| Escolha | Fórmula | Facção |
|---|---|---|
| Seguir a passagem secreta | `S:12,C:8` | — |
| Devolver a carta | `H:18,C:-10,FS:5` | — |
| Compartilhar as cartas | `G:-5,R:18,FS:10` | — |
| Vender a navegação à Corte | `G:56,C:22,FC:10` | corte |
| Apagar os faróis | `D:8,C:25,FD:10` | culto |

## O Preço da Carga Escondida (echo_convoy_hide)
O naufrágio guarda a segunda metade da carga que você ajudou a ocultar. Fiscalização se aproxima.

Grupo: ecos; local: Cemitério de Naus; gatilho: Carga → Esconder carga.

| Escolha | Fórmula | Facção |
|---|---|---|
| Entregar o restante | `G:40,C:10,FS:5` | sobreviventes |
| Destruir as provas | `H:15,C:-15,FS:5` | — |
| Oferecer a carga aos rebeldes | `G:-10,C:-10,FS:10` | — |
| Abater a patrulha | `H:-15,G:56,FC:10` | corte |
| Afundar os contrabandistas | `G:72,C:25,FC:10` | corte |

## Os Restos da Fiscalização (echo_convoy_report)
Após a denúncia, há mortos entre inocentes. Os registros de fiscalização estão no fundo do mar.

Grupo: ecos; local: Cemitério de Naus; gatilho: Carga → Denunciar comboio.

| Escolha | Fórmula | Facção |
|---|---|---|
| Resgatar as provas | `R:22,C:-8,FS:5` | — |
| Apagar as marcas da Corte | `G:44,C:18,FC:10` | — |
| Reparar os barcos civis | `G:-10,H:15,FS:10` | — |
| Saquear os restos | `G:68,C:22,FC:10` | corte |
| Contaminar os restos | `D:12,C:32,FD:10` | culto |

## As Cartas dos Afogados (echo_convoy_charts)
As rotas clandestinas conduzem a uma nau perdida e a portos apagados da memória.

Grupo: ecos; local: Cemitério de Naus; gatilho: Carga → Comprar cartas.

| Escolha | Fórmula | Facção |
|---|---|---|
| Decifrar a passagem | `S:10,C:8` | — |
| Revender as cartas | `G:48,FC:5` | corte |
| Divulgar as rotas | `G:-5,R:18,FS:10` | — |
| Roubar a nau cartográfica | `G:64,C:22,FC:10` | corte |
| Rasgar a geografia | `D:8,C:25,FD:10` | culto |

## A Vigília dos Cativos (echo_ritual_free)
Os libertos chegaram ao mosteiro. Os monges pedem que sejam protegidos da resposta do Culto.

Grupo: ecos; local: Mosteiro Tortle; gatilho: Liturgia → Libertar prisioneiros.

| Escolha | Fórmula | Facção |
|---|---|---|
| Proteger os cativos | `H:20,C:-15,FS:8` | — |
| Ouvir os sonhos | `R:20,C:10,FS:5` | — |
| Treinar os libertos | `G:-8,T:10,FS:10` | — |
| Entregar os fugitivos | `G:60,C:24,FC:10` | corte |
| Devolver os cativos ao ídolo | `D:12,C:35,FD:10` | culto |

## A Fumaça Tem Voz (echo_ritual_powder)
A pólvora roubada sussurra nos porões. Os monges podem silenciá-la ou permitir que ela ensine outra salva.

Grupo: ecos; local: Mosteiro Tortle; gatilho: Liturgia → Roubar pólvora.

| Escolha | Fórmula | Facção |
|---|---|---|
| Apaziguar a pólvora | `G:-10,C:-20,FS:5` | — |
| Escutar a pólvora | `D:7,C:20,FD:5` | culto |
| Isolar o barril | `G:-10,H:15,C:-10` | — |
| Roubar o acervo do mosteiro | `G:50,C:25,FC:10` | corte |
| Acender o círculo de sal | `D:15,C:35,FD:10` | culto |

## A Âncora do Pacto (echo_ritual_pact)
O sino do mosteiro soa sem vento. Os monges sabem como aliviar o vínculo, mas o mar oferece atalhos.

Grupo: ecos; local: Mosteiro Tortle; gatilho: Liturgia → Pacto das marés.

| Escolha | Fórmula | Facção |
|---|---|---|
| Aliviar o vínculo | `G:-10,C:-25,FS:5` | — |
| Aprofundar o pacto | `S:12,C:20,FD:10` | culto |
| Romper a corrente | `H:-10,T:10,C:-20,FS:5` | — |
| Subjugar os monges | `G:60,C:25,FC:10` | corte |
| Enraizar o ídolo | `D:15,C:35,FD:10` | culto |