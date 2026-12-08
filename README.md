# O Mar de Sangue

## Auditoria de assets (pré-alfa)

Acesse a [galeria de auditoria](https://pedromaintenance.github.io/o-mar-de-sangue/asset-audit.html) para consultar imagens, sprites, efeitos, ícones e áudio referenciado no jogo. O catálogo compara a árvore pública do repositório com referências encontradas nos scripts e a lista de pré-cache da PWA; permite filtrar, inspecionar dimensões, verificar possível ausência e exportar JSON/CSV.

**Importante:** “sem referência literal” não significa necessariamente “não utilizado” (o jogo pode gerar caminhos dinamicamente). Caso a API de arquivos do GitHub falhe, o catálogo opera em modo parcial usando o pré-cache e o código de carregamento. A auditoria é somente leitura e **não exclui assets**.

PWA offline de combate naval na Carcaça. Consulte [ROADMAP.md](ROADMAP.md) para prioridades, entregas e critérios de conclusão.

**v192 — Base Sólida II (pré-alfa):** tripulação em linha própria no porto, correções das três causas de falha do CI v191 e cobertura ampliada de HUD, expiração e retorno. O CI v192 ainda precisa concluir. Próximo ciclo: v193, Dilemas da Maré, condicionado à estabilização P0.

A identidade oficial é **Porto 3.0 — A Maré Negra**. O layout clássico
continua acessível com `?theme=classic`.

Notas de versões anteriores: `docs/RELEASE-V151.md`.


## Chefe naval — A Devoradora de Juramentos
A arquinau cultista de Daegon usa exclusivamente `assets/abyss/cult_barge.png`.
Spritesheet 2048×646, quatro quadros horizontais de 512×646, proa para baixo.
Ela estreia como chefe da missão 25 (a cada 50 missões), e no sandbox como
chefe da onda 15 (a cada 30 ondas). Tem cinco projéteis por salva, um
círculo ritual de sangue telegrafado e convoca dois reforços quando a
integridade cai abaixo de 48%. Não entra no sorteio dos inimigos comuns.
Os encontros existentes com Kraken/Dagon não são alterados.

## Dagon, Senhor das Profundezas (encontro separado)
O **Arauto de Dagon** mantém o identificador `dagon` e os quatro quadros de `assets/v15/dagon_emerging.png`; o **Senhor das Profundezas** usa `dagon_senhor` e `assets/abyss/dagon.png`.
A batalha exclusiva estreia na missão 40 (depois 140, 240...) e nas ondas 20, 80, 140... do sandbox. O Senhor usa Fendas de Sangue telegrafadas e invoca Olhos em duas fases, sem substituir o ciclo do Arauto. Ver [guia do encontro](docs/dagon-lord-encounter.md).
