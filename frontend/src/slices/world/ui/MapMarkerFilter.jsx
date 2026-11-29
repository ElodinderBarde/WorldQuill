import { FLAG_KIND, MARKER_FILTER_ALL, symbolOptions } from '../adapter/mapMarkerView.js';

const KINDS = [
    { kind: MARKER_FILTER_ALL.kind, label: 'Alle' },
    { kind: FLAG_KIND.BUILDING, label: 'Gebäude' },
    { kind: FLAG_KIND.NPC, label: 'NPC' },
];

/** Filter of the markers: first the kind (all, buildings, NPC), then a single symbol of that kind. */
export default function MapMarkerFilter({ markers, filter, onChange, showLabels, onToggleLabels }) {
    const symbols = symbolOptions(markers, filter.kind);

    return (
        <div className="map-filter">
            <div className="map-filter__kinds" role="group" aria-label="Art der Markierung">
                {KINDS.map((entry) => (
                    <button key={entry.kind} type="button" aria-pressed={filter.kind === entry.kind}
                            onClick={() => onChange({ kind: entry.kind, flag: '' })}>
                        {entry.label}
                    </button>
                ))}
            </div>
            <select value={filter.flag} aria-label="Symbol" onChange={(event) => onChange({ ...filter, flag: event.target.value })}>
                <option value="">Alle Symbole</option>
                {symbols.map((symbol) => <option key={symbol.flag} value={symbol.flag}>{symbol.label}</option>)}
            </select>
            <label className="map-filter__labels">
                <input type="checkbox" checked={showLabels} onChange={(event) => onToggleLabels(event.target.checked)} />
                Namen auf der Karte zeigen
            </label>
        </div>
    );
}
