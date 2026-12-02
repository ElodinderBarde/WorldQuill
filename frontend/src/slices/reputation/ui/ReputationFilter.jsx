import { EMPTY_ROW_FILTER, ROW_KIND, isFiltered } from '../usecase/reputationFilter.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

const KINDS = [
    { kind: ROW_KIND.ALL, label: 'Alle' },
    { kind: ROW_KIND.CLAN, label: 'Clans' },
    { kind: ROW_KIND.FACTION, label: 'Fraktionen' },
    { kind: ROW_KIND.RELIGION, label: 'Religionen' },
    { kind: ROW_KIND.LEGACY, label: 'Alte' },
];

/** Filter of the matrix: name, kind of the row, faction (with its clans), only rows with reputation. */
export default function ReputationFilter({ filter, onChange, factions, shown, total }) {
    const change = (patch) => onChange({ ...filter, ...patch });

    return (
        <div className="reputation-filter">
            <input type="search" value={filter.text} placeholder="Name suchen" aria-label="Name suchen"
                   onChange={(event) => change({ text: event.target.value })} />
            <div className="reputation-filter__kinds" role="group" aria-label="Art">
                {KINDS.map((entry) => (
                    <button key={entry.kind} type="button" aria-pressed={filter.kind === entry.kind}
                            onClick={() => change({ kind: entry.kind })}>{entry.label}</button>
                ))}
            </div>
            <select value={filter.factionId} aria-label="Fraktion" onChange={(event) => change({ factionId: event.target.value })}>
                <option value="">Alle Fraktionen</option>
                {sortedByLabel(factions, (faction) => faction.name).map((faction) => <option key={faction.id} value={faction.id}>{faction.name}</option>)}
            </select>
            <label className="reputation-filter__values">
                <input type="checkbox" checked={filter.onlyWithValues} onChange={(event) => change({ onlyWithValues: event.target.checked })} />
                nur mit Ruf
            </label>
            {isFiltered(filter) && (
                <button type="button" onClick={() => onChange(EMPTY_ROW_FILTER)} title="Filter aufheben">
                    {shown} von {total} ✕
                </button>
            )}
        </div>
    );
}
