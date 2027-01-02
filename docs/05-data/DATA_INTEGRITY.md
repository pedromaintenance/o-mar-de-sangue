# Integridade — riscos e testes
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Auditoria estática.

| Risco | Evidência | Teste/mitigação proposta |
|---|---|---|
| Falha silenciosa de gravação | store captura exceção | simular quota e bloqueio; aviso persistência indisponível |
| Save inválido vira defaults | load valida parcialmente | preservar raw e oferecer recuperação antes de gravar |
| Concorrência entre abas | read-modify-write sem trava aparente | duas abas comprando/liquidando; revisão de conflito |
| Rollback único | apply substitui snapshot | exportação prévia e falha simulada |
| Importação não autentica origem | validação estrutural | não prometer proteção antitrapaça |
| Cache desatualizado | cache-first | testar atualização online/offline e versão exibida |
| Instalação incompleta | addAll | verificar cada caminho no deploy |

Prioridade proposta: proteger progresso antes de refatorar. Nenhum teste executado; riscos não equivalem a incidentes comprovados.
## Casos adicionais D09
- INT-01: persistir 1000 ouro, simular falha ao gravar 1500, chamar load; verificar se perfil mais recente permanece acessível e aviso é exibido. Código atual prioriza v4 antigo; risco estático.
- INT-02: v4 JSON truthy estruturalmente inválido e v3 válido; verificar recuperação explícita sem sobrescrita silenciosa. Código atual pode retornar defaults.
- INT-03: restauração com falha na gravação e falha adicional na recuperação; não prometer atomicidade. SeaSaveTransfer.apply tenta restaurar, sem garantia em caso de segunda falha.
Nenhum caso executado nesta etapa.
