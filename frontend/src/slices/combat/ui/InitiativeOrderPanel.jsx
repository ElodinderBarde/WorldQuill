import HitPointBar from '@/slices/players/ui/HitPointBar.jsx';
import { COMBATANT_KIND, isDefeated, isStarted, turnOrder } from '../usecase/combat.js';
import HitPointControl from './HitPointControl.jsx';

const UP = -1;
const DOWN = 1;

const sameInitiative = (left, right) => left != null && right != null && left.initiative === right.initiative;

function rowClass(combatant, active) {
    return [
        'combat-order__row',
        active ? 'is-active' : '',
        isDefeated(combatant) ? 'is-defeated' : '',
        combatant.initiative == null ? 'is-unrolled' : '',
    ].filter(Boolean).join(' ');
}

function CombatantRow({ combatant, active, previous, next, character, actions, onPlayerHitPoints }) {
    const player = combatant.kind === COMBATANT_KIND.PLAYER;
    const hitPoints = player ? character : combatant;
    const armorClass = player ? character?.armorClass : combatant.armorClass;
    const changeHitPoints = (change) => (player
        ? onPlayerHitPoints(character, change)
        : actions.changeMonsterHitPoints(combatant.id, change));

    return (
        <li className={rowClass(combatant, active)} aria-current={active ? 'step' : undefined}>
            <span className="combat-order__initiative" title="Initiative">{combatant.initiative ?? '—'}</span>
            <span className="combat-order__name">
                <strong>{combatant.name}</strong>
                <small>
                    {player ? 'Spieler' : 'Monster'}{armorClass != null ? ` · RK ${armorClass}` : ''}{isDefeated(combatant) ? ' · besiegt' : ''}
                </small>
            </span>
            <span className="combat-order__hp">
                {hitPoints?.maxHitPoints != null && (
                    <>
                        <HitPointBar character={hitPoints} compact />
                        <HitPointControl name={combatant.name} onChange={changeHitPoints} />
                    </>
                )}
            </span>
            <span className="combat-order__move">
                <button type="button" title="Bei gleicher Initiative vorziehen" aria-label={`${combatant.name} vorziehen`}
                    disabled={!sameInitiative(previous, combatant)} onClick={() => actions.move(combatant.id, UP)}>▲</button>
                <button type="button" title="Bei gleicher Initiative zurückstellen" aria-label={`${combatant.name} zurückstellen`}
                    disabled={!sameInitiative(next, combatant)} onClick={() => actions.move(combatant.id, DOWN)}>▼</button>
            </span>
        </li>
    );
}

/**
 * Initiative order with the active combatant, round and hit points. Player hit points go to the character
 * (backend), monster hit points stay in the combat.
 */
export default function InitiativeOrderPanel({ combat, actions, charactersById, onPlayerHitPoints }) {
    const order = turnOrder(combat);
    const started = isStarted(combat);
    const canStart = order.some((combatant) => combatant.initiative != null);

    return (
        <>
            <div className="combat-order__head">
                <h2>{started ? `Runde ${combat.round}` : 'Reihenfolge'}</h2>
                <div className="combat-panel__row">
                    {started && <button type="button" onClick={actions.previous}>Zurück</button>}
                    <button type="button" onClick={actions.next} disabled={!canStart}>{started ? 'Nächster Zug' : 'Kampf starten'}</button>
                    {combat.combatants.length > 0 && <button type="button" onClick={actions.end}>Kampf beenden</button>}
                </div>
            </div>
            {order.length === 0 && <p className="combat-panel__hint">Spieler übernehmen und Monster hinzufügen.</p>}
            <ol className="combat-order">
                {order.map((combatant, index) => (
                    <CombatantRow key={combatant.id} combatant={combatant} active={combatant.id === combat.activeId}
                        previous={order[index - 1]} next={order[index + 1]}
                        character={combatant.kind === COMBATANT_KIND.PLAYER ? charactersById.get(combatant.characterId) : null}
                        actions={actions} onPlayerHitPoints={onPlayerHitPoints} />
                ))}
            </ol>
        </>
    );
}
