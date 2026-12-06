# Os Interesses do Convés — 07-B / v139

Continuação isolada de 07-A; v137 congelada. v138: dois workflows verdes, incluindo Base Sólida (o inventário anterior não coletava o teste localizado em prototypes). Nesta versão o runner passa a importar ambos os testes através de tests/crew-prototype.test.cjs. Sem dependências novas.

## Regras experimentais

A tripulação é uma organização do trabalho, não uma barra universal de felicidade. Quatro dimensões independentes: fadiga (carga de trabalho), confiança (compromissos cumpridos), segurança percebida (exposição a riscos) e solidariedade (respostas a terceiros). Segurança e solidariedade são registros descritivos, não modificadores ocultos. A confiança e fadiga condicionam apenas ordens extraordinárias: fadiga >=80 ou confiança <=25 impede iniciar nova ordem, jamais bloqueia operações ordinárias. Ordens já iniciadas têm custo na conclusão/disparo; impacto pode interromper reparo ou cancelar preparação seletiva em exaustão. Nada persiste entre expedições.

| Trabalho/evento | Fadiga |
|---|---:|
| Salva normal | +8 |
| Fogo seletivo | +10 |
| Guinada | +12 |
| Reparo normal concluído | +12 |
| Mutirão concluído | +18 |
| Reconhecimento | +6 |
| Impacto aceito no protótipo | +10 |

Duas janelas seguras por viagem, descanso apenas sem tarefa ativa e fadiga >=20: -30 fadiga, +5 confiança, +3 segurança, uma vigília simbólica. Não simula tempo de navegação, não é consumível da campanha; limite evita exploração de descanso infinito. Reparos interrompidos não gastam kit/ordem, não recebem fadiga de conclusão. Nenhuma penalidade de fome ou contador de salários.

## Carta e encontro
No porto promete-se 30% ou 50% do saque recuperado; acordo bloqueado após zarpar. Não gera bônus antecipado. Encontro único de destroço com náufragos: recuperar carga (100 ouro, +20 fadiga, -10 segurança); priorizar resgate (40 ouro, +15 fadiga, -5 segurança, +12 solidariedade); abandonar (0 ouro, +8 segurança, -5 solidariedade). São hipóteses narrativas, sem alinhamento/facção automática. Não há repetição do encontro. Não é mecânica real de salvamento.
Ao encerrar, paga integral, metade ou nada: dívida = prometido - pago; capitão = recuperado - pago. Cumprir parcela positiva +10 confiança; metade -15 (se pagamento positivo); inadimplência total -30. Sem parcela devida, delta zero. Naufrágio perde toda a carga, liquidação automática sem crédito ou dívida sobre saque não recuperado. Sem possibilidade de repetir liquidação. O efeito sobre confiança ao retorno é registrado, mas não afeta a próxima viagem nesta fase; não fingir persistência. Não há recompensa canônica, salário ou alteração de save. Coeficientes, enquadramento do encontro e direito de partilha requerem aprovação.

## Verificação
164 verificações executadas diretamente em JavaScript com o modelo v138 original, incluindo 18 combinações de carta/rota/pagamento, conservação de ouro, impedimentos, descanso limitado, cancelamento, naufrágio e reexecução. Incluído teste Node no inventário integrado. Protótipo HTML atualizado, mantém quatro oficiais; CI novo e QA humano pendentes. Não alterar a candidata v137, o runtime, cache ou contratos. Próximo 07-C: comparar especializações de organização do trabalho e custos de oportunidade, não upgrades permanentes; integração depende de aprovação de design e homologação.
