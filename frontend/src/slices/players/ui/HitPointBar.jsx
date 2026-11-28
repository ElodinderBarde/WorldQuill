import { healthState, hitPointPercent } from '../usecase/hitPoints.js';

/** Hit points as bar and text "18 / 23 (+2)". */
export default function HitPointBar({ character, compact = false }) {
    const percent = hitPointPercent(character);
    const current = character.currentHitPoints ?? character.maxHitPoints;
    const temporary = character.temporaryHitPoints > 0 ? ` (+${character.temporaryHitPoints})` : '';

    return (
        <div className={`hp-bar${compact ? ' hp-bar--compact' : ''}`}
             title={`Trefferpunkte ${current ?? '—'} von ${character.maxHitPoints ?? '—'}${temporary}`}>
            <div className="hp-bar__track">
                <div className={`hp-bar__fill hp-bar__fill--${healthState(character)}`} style={{ width: `${percent ?? 0}%` }} />
            </div>
            <span className="hp-bar__text">
                {current ?? '—'} / {character.maxHitPoints ?? '—'}{temporary}
            </span>
        </div>
    );
}
