import { formatBonus } from '@/slices/players/adapter/playerCharacterView.js';

const MIN_INITIATIVE = -10;
const MAX_INITIATIVE = 50;

const toInitiative = (text) => (text === '' ? null : Number.parseInt(text, 10));

/** Participant with the field for the rolled initiative (total of d20 and bonus). */
export default function InitiativeRow({ combatant, onInitiative, onRemove, details }) {
    return (
        <li className="combat-entry">
            <div className="combat-entry__name">
                <strong>{combatant.name}</strong>
                <small>Ini {formatBonus(combatant.initiativeBonus)}{details ? ` · ${details}` : ''}</small>
            </div>
            <input type="number" className="combat-entry__initiative" min={MIN_INITIATIVE} max={MAX_INITIATIVE}
                value={combatant.initiative ?? ''} placeholder="—" aria-label={`Initiative von ${combatant.name}`}
                onChange={(event) => onInitiative(combatant.id, toInitiative(event.target.value))} />
            <button type="button" className="combat-entry__remove" onClick={() => onRemove(combatant.id)}
                title="Aus dem Kampf entfernen" aria-label={`${combatant.name} entfernen`}>×</button>
        </li>
    );
}
