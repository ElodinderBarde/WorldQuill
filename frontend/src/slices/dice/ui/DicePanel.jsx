import { useRef, useState } from 'react';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { ADVANTAGE, DIE_SIDES, DISADVANTAGE } from '../usecase/diceExpression.js';
import { formatRoll } from '../usecase/diceRoll.js';
import { useDiceRoller } from '../usecase/useDiceRoller.js';
import DiceTray from './DiceTray.jsx';

const QUICK_ROLLS = [
    ...DIE_SIDES.map((sides) => ({ label: `W${sides}`, notation: `1W${sides}` })),
    { label: 'Vorteil', notation: ADVANTAGE, title: '2W20, der höhere zählt' },
    { label: 'Nachteil', notation: DISADVANTAGE, title: '2W20, der tiefere zählt' },
];

/** Content of the dice dropdown: 3D surface, quick dice, own notation, result and the last rolls. */
export default function DicePanel({ hidden }) {
    const viewRef = useRef(null);
    const dice = useDiceRoller(viewRef);
    const { activeWorldId } = useWorlds();
    const [notation, setNotation] = useState('');
    const [toGameLog, setToGameLog] = useState(false);

    const roll = (text) => dice.roll(text, { campaignId: toGameLog ? activeWorldId : null });
    const submit = (event) => {
        event.preventDefault();
        roll(notation);
    };

    return (
        <div className="dice-panel" hidden={hidden} role="dialog" aria-label="Würfel">
            <DiceTray viewRef={viewRef} visible={!hidden} />
            <div className="dice-quick">
                {QUICK_ROLLS.map((quick) => (
                    <button key={quick.label} type="button" disabled={dice.rolling} title={quick.title ?? quick.notation}
                            onClick={() => roll(quick.notation)}>
                        {quick.label}
                    </button>
                ))}
            </div>
            <form className="dice-notation" onSubmit={submit}>
                <input value={notation} onChange={(event) => setNotation(event.target.value)} placeholder="z. B. 2W6+1W4+3 oder 4W6kh3"
                       aria-label="Würfelnotation" maxLength={60} />
                <button type="submit" disabled={dice.rolling}>Würfeln</button>
            </form>
            {dice.message && <p className="dice-message" role="alert">{dice.message}</p>}
            <p className="dice-result" aria-live="polite">
                {dice.rolling ? 'Die Würfel rollen …' : dice.current && (
                    <><strong>{dice.current.total}</strong> <span>{formatRoll(dice.current)}</span></>
                )}
            </p>
            {activeWorldId != null && (
                <label className="dice-gamelog">
                    <input type="checkbox" checked={toGameLog} onChange={(event) => setToGameLog(event.target.checked)} />
                    Würfe ins Spiel-Log der aktiven Welt schreiben
                </label>
            )}
            {dice.history.length > 1 && (
                <ol className="dice-history" aria-label="Letzte Würfe">
                    {dice.history.slice(1).map((entry) => (
                        <li key={entry.id}>
                            <button type="button" disabled={dice.rolling} title="Nochmals würfeln" onClick={() => roll(entry.notation)}>
                                {formatRoll(entry)}
                            </button>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
