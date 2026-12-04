import { useRef, useState } from 'react';
import { recordDiceRoll } from '@/slices/gamelog/usecase/recordDiceRoll.js';
import { randomDie } from '../framework/cryptoRandom.js';
import { parseDiceExpression } from './diceExpression.js';
import { formatRoll, rollDice } from './diceRoll.js';
import { toAnimation } from './diceAnimation.js';

const HISTORY_LENGTH = 10;

/**
 * Dice roller of the navbar. The result comes from rollDice (crypto random); the 3D view only shows it.
 * The result appears when the dice lie still. The history lives in the page only (no server).
 *
 * @param {{ show: (dice: { notation: string, values: number[] }) => Promise<void> } | null} viewRef.current
 *   3D view; null while it loads or when the browser cannot show it
 */
export function useDiceRoller(viewRef) {
    const [current, setCurrent] = useState(null);
    const [history, setHistory] = useState([]);
    const [rolling, setRolling] = useState(false);
    const [message, setMessage] = useState('');
    const nextId = useRef(1);

    /** @returns true if the notation was valid */
    const roll = async (notation, { campaignId = null } = {}) => {
        const parsed = parseDiceExpression(notation);
        if (parsed.error) {
            setMessage(parsed.error);
            return false;
        }
        setMessage('');
        setRolling(true);
        const result = { id: nextId.current++, ...rollDice(parsed.expression, randomDie) };
        try {
            await viewRef.current?.show(toAnimation(result));
        } catch (err) {
            console.error('3D-Würfel:', err);
        }
        setCurrent(result);
        setHistory((entries) => [result, ...entries].slice(0, HISTORY_LENGTH));
        setRolling(false);
        if (campaignId != null) {
            recordDiceRoll(formatRoll(result), campaignId)
                .catch((err) => setMessage(`Nicht im Spiel-Log: ${err?.message ?? err}`));
        }
        return true;
    };

    return { current, history, rolling, message, roll };
}
