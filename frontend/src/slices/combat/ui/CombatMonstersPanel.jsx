import { COMBATANT_KIND } from '../usecase/combat.js';
import InitiativeRow from './InitiativeRow.jsx';
import MonsterGroupForm from './MonsterGroupForm.jsx';

const monsterDetails = (monster) =>
    [monster.armorClass != null ? `RK ${monster.armorClass}` : null, monster.maxHitPoints != null ? `TP ${monster.maxHitPoints}` : null]
        .filter(Boolean)
        .join(' · ');

/** Monster list of the combat: add groups, enter or roll the initiative. */
export default function CombatMonstersPanel({ combat, actions, monsters }) {
    const combatMonsters = combat.combatants.filter((combatant) => combatant.kind === COMBATANT_KIND.MONSTER);
    const unrolled = combatMonsters.some((monster) => monster.initiative == null);

    return (
        <>
            <h2>Monster</h2>
            <MonsterGroupForm monsters={monsters} onAdd={actions.addMonsters} />
            {combatMonsters.length === 0 && <p className="combat-panel__hint">Noch keine Monster im Kampf.</p>}
            {unrolled && (
                <button type="button" onClick={actions.rollMonsters} title="W20 plus Initiative-Bonus für Monster ohne Initiative">
                    Fehlende Initiative würfeln
                </button>
            )}
            <ul className="combat-entries">
                {combatMonsters.map((monster) => (
                    <InitiativeRow key={monster.id} combatant={monster} details={monsterDetails(monster)}
                        onInitiative={actions.setInitiative} onRemove={actions.remove} />
                ))}
            </ul>
        </>
    );
}
