# Plano de refatoração
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. Proposta, não implementação.

1. Executar baseline lógica/browser e registrar falhas; preservar backups de teste.
2. Proteger persistência e recuperação (TD01/02), testes de quota e corrupção.
3. Validar publicação e cache (TD07).
4. Capturar matriz visual e controles; corrigir regressões P0; consolidar CSS incrementalmente por componente.
5. Extrair responsabilidades de Game.js por fronteiras existentes, mantendo API e ordem do loop; um subsistema por commit.
6. Medir desempenho antes de mudar algoritmos; otimizar somente gargalos demonstrados.
7. Revisar conteúdo, procedência e contratos; retomar expansão após gates.

Gate por mudança: testes relevantes + regressão completa quando viável, comparação visual, documentação, changelog, versão e verificação do deploy. Não reescrever engine nem migrar schema sem necessidade demonstrada.