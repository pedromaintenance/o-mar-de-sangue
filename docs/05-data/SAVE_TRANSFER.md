# Transferência de saves
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. [SeaSaveTransfer.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/SeaSaveTransfer.js). Envelope format mar-de-sangue-captain-backup, schema 4, exportedAt ISO UTC, profile. Limite 256*1024 caracteres JS (mensagem diz KB). parse valida sem gravar. apply valida candidato, captura perfil atual e raw v4, grava rollback antes de substituir, confirma leitura idêntica; tenta restaurar valores anteriores se falhar. Rollback único; laboratório bloqueia restauração. Reset deliberado remove rollback via UI quando aplicável.

## Referências UI
- 102: if(file.size>SEA_SAVE_TRANSFER.maxSize)throw Error('Arquivo maior que 256 KB.');
- 103: const data=SEA_SAVE_TRANSFER.parse(await file.text());
- 291: exportedAt:now.toISOString(),profile};
- 341: if(['export-backup','restore-file','restore-rollback','restore-confirm','restore-arm','reset','reset-confirm','ct001-scenario'].includes(name)){
- 433: if(name==='restore-rollback'){
- 434: const snapshot=SEA_SAVE_TRANSFER.lastRollback();
- 450: SEA_SAVE_TRANSFER.apply(this.pendingRestore.profile);
- 461: try{SEA_SAVE_TRANSFER.clearRollback();}
- 718: const rollback=SEA_SAVE_TRANSFER.lastRollback();
- 757: (rollback?controls('restore-rollback','↶ DESFAZER RESTAURAÇÃO','Recuperar o save anterior'):'')+

Não há assinatura criptográfica; validação estrutural não autentica autoria.
Nota D09: apply grava snapshot antes de substituir o save; se a substituição falhar, tenta recuperar raw anterior e snapshot anterior. Se a recuperação também falhar, não há garantia transacional. O limite do input file é em bytes; parse mede unidades UTF-16 de string JS. Não tratar os dois limites como equivalentes.
