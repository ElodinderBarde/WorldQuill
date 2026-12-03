import { useState } from 'react';
import { COMBATANT_KIND } from '../usecase/combat.js';
import EncounterLibrary from './EncounterLibrary.jsx';
import InitiativeRow from './InitiativeRow.jsx';
import MonsterGroupForm from './MonsterGroupForm.jsx';

const monsterDetails = (monster) =>
    [
        monster.armorClass != null ? `RK ${monster.armorClass}` : null,
        monster.maxHitPoints != null ? `TP ${monster.maxHitPoints}${monster.hitDice ? ` (${monster.hitDice})` : ''}` : null,
    ]
        .filter(Boolean)
        .join(' · ');

/** Monster list of the combat: add groups or a wave of a prepared encounter, enter or roll the initiative. */
export default function CombatMonstersPanel({ combat, actions, monsters }) {
    const [libraryOpen, setLibraryOpen] = useState(false);
    const combatMonsters = combat.combatants.filter((combatant) => combatant.kind === COMBATANT_KIND.MONSTER);
    const unrolled = combatMonsters.some((monster) => monster.initiative == null);

    return (
        <>
            <div className="combat-panel__head">
                <h2>Monster</h2>
                <button type="button" onClick={() => setLibraryOpen(true)} title="Vorbereitete Begegnungen mit Wellen">Begegnungen …</button>
            </div>
            {libraryOpen && <EncounterLibrary monsters={monsters} onAddWave={actions.addWave} onClose={() => setLibraryOpen(false)} />}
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
