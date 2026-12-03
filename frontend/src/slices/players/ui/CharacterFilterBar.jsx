import { ALL, NO_FILTER, WITHOUT_PARTY, isFiltered } from '../usecase/characterFilter.js';

/** Filter of the player characters: name, party, class and "only the active party". */
export default function CharacterFilterBar({ filter, onChange, parties, classes, activeParty, shownCount, totalCount }) {
    const change = (fields) => onChange({ ...filter, ...fields });
    return (
        <div className="players-filter">
            <input type="search" value={filter.search} placeholder="Name oder Spieler" aria-label="Charakter oder Spieler suchen"
                   onChange={(event) => change({ search: event.target.value })} />
            <select value={filter.partyId} aria-label="Party" onChange={(event) => change({ partyId: event.target.value })}>
                <option value={ALL}>Alle Partys</option>
                <option value={WITHOUT_PARTY}>Ohne Party</option>
                {parties.map((party) => <option key={party.id} value={String(party.id)}>{party.name}</option>)}
            </select>
            <select value={filter.npcClass} aria-label="Klasse" onChange={(event) => change({ npcClass: event.target.value })}>
                <option value={ALL}>Alle Klassen</option>
                {classes.map((npcClass) => <option key={npcClass} value={npcClass}>{npcClass}</option>)}
            </select>
            <label title={activeParty ? `Nur Mitglieder von „${activeParty.name}“` : 'Keine Party ist aktiv'}>
                <input type="checkbox" checked={filter.onlyActiveParty} disabled={!activeParty}
                       onChange={(event) => change({ onlyActiveParty: event.target.checked })} />
                Nur aktive Party
            </label>
            <small className="players-panel__hint">{shownCount} von {totalCount}</small>
            {isFiltered(filter) && <button type="button" onClick={() => onChange(NO_FILTER)}>Filter löschen</button>}
        </div>
    );
}
