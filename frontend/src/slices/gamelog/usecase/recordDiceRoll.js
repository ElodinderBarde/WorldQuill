import { addGameLogEntry } from '../framework/api/gameLogGateway.js';
import { GAME_LOG_KIND } from './gameLogKinds.js';

const PREFIX = 'Würfelwurf ';

/**
 * A dice roll of the navbar in the game log of the world, as a note (the backend knows no own kind for it).
 * A failure must not stop the dice roller; the caller shows the message.
 */
export function recordDiceRoll(text, campaignId) {
    return addGameLogEntry({ kind: GAME_LOG_KIND.MANUAL, text: PREFIX + text, campaignId });
}
