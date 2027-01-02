# GDD — Mar de Sangue v194.3

Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. D03-A: regras centrais documentadas; D03-B combate, IA, moral e oficiais detalhados pendentes.

## Loop
Porto → missão ou sandbox → navegação, combate, exploração → liquidação → estaleiro → nova viagem. Campanha avança estágio; sandbox financia melhorias. [Progressão](PROGRESSION.md), [Economia](ECONOMY.md), [Missões](MISSIONS.md).

## Especializações
Três requisitos no nível 3, coexistentes: artilharia (canhoes/cadencia/bateria) +12% dano, +15% salva firme; proa (casco/esporao/reforco) +15% abalroamento, +20% investida; ventos (velas/leme/impulso) +10% velocidade, +8% giro, +25% giro em arrancada; cartógrafos (cartas/ima/oficina) +10% radar/coleta, +50% atração firme. Condições de aplicação tática serão verificadas em D03-B.

## Oficiais — catálogo base
Iria Pólvora (gunner): +8% dano; Bram Sete-Cavilhas (carpenter): +0,5 PV/s reparo; Nair dos Faróis (navigator): +8% velocidade; Dália Corda-Firme (boatswain): moral inicial 80 em vez de 70. Fonte [SeaGunnery.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaGunnery.js). Opiniões elegíveis alteram lealdade em ±10, moral +3/-6, com limites 0–100; até oito opiniões distintas por ilha/viagem conforme guardas. Eventos de oficial limitados a dois por viagem, bônus moral 2/4/6 conforme lealdade. Disponibilidade e XP pendentes de auditoria detalhada.

## Sandbox
Ondas a cada 52 s de simulação ativa; cura max(8,10% HP máximo), limitada ao máximo; reforços e tesouro 20+17×onda. Chefes a cada cinco ondas, exceções e ciclos de invocação em [MISSIONS.md](MISSIONS.md). Não confundir contratos com ondas normais.

## Pendências
D03-B: escalonamento, IA, colisões, dano, projéteis, moral, XP, feitos, contratos. D04 conteúdo; D05 UI; D06 dados; D07 qualidade; D08 consolidação. Nenhuma alteração executável.