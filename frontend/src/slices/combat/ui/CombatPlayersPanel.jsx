import { COMBATANT_KIND } from '../usecase/combat.js';
import InitiativeRow from './InitiativeRow.jsx';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/** Player characters in the combat: take over the party, enter the initiative the players rolled. */
export default function CombatPlayersPanel({ combat, actions, parties, selection }) {
    const players = combat.combatants.filter((combatant) => combatant.kind === COMBATANT_KIND.PLAYER);

    return (
        <>
            <h2>Spieler</h2>
            <div className="combat-panel__row">
                <select value={selection.party?.id ?? ''} aria-label="Party"
                    onChange={(event) => selection.selectParty(event.target.value ? Number(event.target.value) : null)}>
                    <option value="">Alle Spieler</option>
                    {sortedByLabel(parties, (party) => party.name).map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}
                </select>
                <button type="button" onClick={() => actions.addPlayers(selection.members)} disabled={selection.members.length === 0}>
                    Übernehmen
                </button>
            </div>
            <p className="combat-panel__hint">Gewürfelte Zahl eintragen (W20 plus Initiative-Bonus).</p>
            {players.length === 0 && <p className="combat-panel__hint">Noch keine Spieler im Kampf.</p>}
            <ul className="combat-entries">
                {players.map((player) => (
                    <InitiativeRow key={player.id} combatant={player} onInitiative={actions.setInitiative} onRemove={actions.remove} />
                ))}
            </ul>
        </>
    );
}
