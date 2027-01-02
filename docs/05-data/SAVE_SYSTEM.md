# Persistência
Baseline e8e0f2154b7d4c0aa9f36fcf93a4243c43866405. [Game.js](https://github.com/pedromaintenance/o-mar-de-sangue/blob/e8e0f2154b7d4c0aa9f36fcf93a4243c43866405/Game.js). load tenta v4, v3, RAM; se parse v4 falhar tenta v3. Perfil sem levels ou gold numérico retorna defaults. store clona para RAM e tenta localStorage; falha silenciada. Laboratório desvia load/store para RAM. Liquidação verifica autorização de contrato, calcula recompensa, atualiza contadores, facção, contratos, oficiais e crônica, grava uma vez. Compra debita e grava. Reset grava defaults.

## Chaves e referências
- 26: try { this.gamepad = localStorage.getItem(this.key) === '1'; } catch (_) {}
- 31: try { localStorage.setItem(this.key, this.gamepad ? '1' : '0'); } catch (_) {}
- 100: const SEA_SAVE_V4 = 'carcaca.mar-de-sangue.v4';
- 101: const SEA_SAVE_V3 = 'carcaca.mar-de-sangue.shipyard.v3';
- 102: let SEA_SESSION = null;
- 232: let raw = SEA_SESSION;
- 233: try { raw = JSON.parse(localStorage.getItem(SEA_SAVE_V4)) || JSON.parse(localStorage.getItem(SEA_SAVE_V3)) || raw; } catch (e) {
- 234: try { raw = JSON.parse(localStorage.getItem(SEA_SAVE_V3)) || raw; } catch (_) { /* editor sandbox */ }
- 258: store(p) { if(typeof SEA_ECONOMY_LAB!=='undefined'&&SEA_ECONOMY_LAB.active){SEA_ECONOMY_LAB.store(p);return;} SEA_SESSION = JSON.parse(JSON.stringify(p)); try { localStorage.setItem(SEA_SAVE_V4, JSON.stringify(p)); } catch (_) { /* keep RAM copy */ } },

Sem sincronização remota demonstrada.
## Precedência e falhas — D09
A cópia RAM não é fallback prioritário: um v4 antigo, válido e truthy prevalece sobre SEA_SESSION após falha de store. Um v4 truthy sem levels ou gold numérico retorna defaults sem tentar v3 por invalidez estrutural. São caminhos inferidos diretamente de Game.js L230–258, não incidentes reproduzidos. Testar quota, save antigo e leitura subsequente. A política pré-alfa permite reset deliberado comunicado, não perda acidental.
