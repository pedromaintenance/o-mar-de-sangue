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