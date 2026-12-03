import { addGameLogEntry } from '../framework/api/gameLogGateway.js';
import { GAME_LOG_KIND } from './gameLogKinds.js';

/** The combat runs only in the browser: its end goes to the game log from here. A failure must not stop the combat. */
export function recordCombatEnd(text, campaignId) {
    return addGameLogEntry({ kind: GAME_LOG_KIND.COMBAT_END, text, campaignId })
        .catch((err) => console.error('Kampfende nicht im Spiel-Log:', err));
}
