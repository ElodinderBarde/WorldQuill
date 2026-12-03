import { useState } from 'react';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { averageDice, parseDice } from '../usecase/diceNotation.js';

const MAX_COUNT = 30;
const EMPTY_GROUP = { name: '', count: '1', armorClass: '', hitPoints: '', initiativeBonus: '' };
const DATALIST_ID = 'combat-monster-names';

const toNumberOrNull = (text) => (text === '' ? null : Number.parseInt(text, 10));

/** Group of monsters of one kind. The name can come from the monster list; the values from the stat block. */
export default function MonsterGroupForm({ monsters, onAdd }) {
    const [group, setGroup] = useState(EMPTY_GROUP);
    const known = monsters.find((monster) => monster.name?.toLowerCase() === group.name.trim().toLowerCase()) ?? null;
    const count = Number.parseInt(group.count, 10);
    const hitPointsText = group.hitPoints.trim();
    // A number or dice notation; every monster of the group rolls its own hit points.
    const dice = hitPointsText === '' ? null : parseDice(hitPointsText);
    const hitPointsValid = hitPointsText === '' || dice != null;
    const valid = group.name.trim() !== '' && count >= 1 && count <= MAX_COUNT && hitPointsValid;
    const field = (key) => ({ value: group[key], onChange: (event) => setGroup({ ...group, [key]: event.target.value }) });

    const submit = (event) => {
        event.preventDefault();
        if (!valid) return;
        onAdd({
            name: known?.name ?? group.name,
            monsterId: known?.id ?? null,
            count,
            armorClass: toNumberOrNull(group.armorClass),
            hitDice: hitPointsText || null,
            initiativeBonus: toNumberOrNull(group.initiativeBonus),
        });
        setGroup(EMPTY_GROUP);
    };

    return (
        <form className="combat-monster-form" onSubmit={submit}>
            <input list={DATALIST_ID} placeholder="Monster, z. B. Goblin" maxLength={100} aria-label="Monster" {...field('name')} />
            <datalist id={DATALIST_ID}>
                {sortedByLabel(monsters, (monster) => monster.name).map((monster) => <option key={monster.id} value={monster.name} />)}
            </datalist>
            {known && (
                <small className="combat-panel__hint">
                    Aus der Monsterliste · HG {known.challengeRating ?? '—'}{known.sourceBook ? ` · ${known.sourceBook}` : ''}
                </small>
            )}
            <div className="combat-monster-form__numbers">
                <label>Anzahl<input type="number" min="1" max={MAX_COUNT} {...field('count')} /></label>
                <label>RK<input type="number" min="0" {...field('armorClass')} /></label>
                <label>TP<input placeholder="2d8+4" maxLength={14} aria-invalid={!hitPointsValid} {...field('hitPoints')} /></label>
                <label>Ini-Bonus<input type="number" {...field('initiativeBonus')} /></label>
            </div>
            {!hitPointsValid && <small className="combat-panel__error">TP: eine Zahl oder Würfel wie 2d8+4 (auch 2w8+4).</small>}
            {dice?.count > 0 && <small className="combat-panel__hint">TP würfeln je Monster, Durchschnitt {averageDice(dice)}</small>}
            <button type="submit" disabled={!valid}>Hinzufügen</button>
        </form>
    );
}
