# Conselho das Três Bandeiras
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. [SeaFactions.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaFactions.js).

| Facção | Identidade | Provação descrita |
|---|---|---|
| Sobreviventes | Resistência, abrigo e solidariedade | Resgate dos Afogados ou acolhimento dos refugiados |
| Corte Feérica | Diplomacia, comércio e domínio | Vender nomes ou denunciar comboio |
| Culto de Dagon | Devoção, sacrifício e transformação | Grande sacrifício ou Pacto das Marés |

Juramento exclusivo: alinhamento >=40, prova reconhecida, sem bandeira atual e sem bloqueio de deserção. Renúncia reduz alinhamento em 20 (mínimo zero) e exige uma viagem independente. Histórico limitado a 24 entradas. Provas persistentes. Cada facção tem 20 estágios visuais e asset animado final de 4 quadros a 4 fps. Benefícios políticos implementados em [SeaFactionPolitics.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaFactionPolitics.js): Sobreviventes +10% cura; Corte +10% tesouro (arredondado para baixo) e patrulhas neutras salvo hostilidade forçada ou alvo de caça; Culto +7% dano base dos canhões e +10% maldição adicionada (arredondada). Comissões exclusivas: Corredor de Deméter, Mandado contra um Desertor e Pólvora para o Abismo. Recompensa base da comissão = 2 × round(base/2 × (1,55 + min(3, sqrt(sorties) × 0,15))). Comissão concluída sem rota inform concede +8 alinhamento, limitado a 100. Deserção pode gerar perseguidor após 15 s. Validação dinâmica pendente.
