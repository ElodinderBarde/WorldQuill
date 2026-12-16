import { useState } from 'react';
import { FLAG_KIND, MARKER_FILTER_ALL, symbolOptions } from '../adapter/mapMarkerView.js';
import MapFilterGroupEditor from './MapFilterGroupEditor.jsx';

const KINDS = [
    { kind: MARKER_FILTER_ALL.kind, label: 'Alle' },
    { kind: FLAG_KIND.BUILDING, label: 'Gebäude' },
    { kind: FLAG_KIND.SPECIAL, label: 'Spezial' },
    { kind: FLAG_KIND.OWN, label: 'Eigene' },
    { kind: FLAG_KIND.NPC, label: 'NPC' },
];
const NEW_GROUP = { name: '', flags: [] };

/**
 * Filter of the markers: the kind (all, buildings, special, NPC), then a single symbol of that kind. A filter group
 * (saved per user) shows the markers of several symbols at once; it is created and changed here.
 */
export default function MapMarkerFilter({ markers, filter, onChange, showLabels, onToggleLabels, filterGroups }) {
    const symbols = symbolOptions(markers, filter.kind);
    // Group in the editor: NEW_GROUP or an existing group; null: editor closed.
    const [editedGroup, setEditedGroup] = useState(null);
    const chosenGroup = filterGroups.groups.find((group) => group.id === filter.groupId) ?? null;

    const saveGroup = async (group) => {
        const saved = await filterGroups.save(group);
        if (!saved) return;
        setEditedGroup(null);
        onChange({ ...MARKER_FILTER_ALL, groupId: saved.id });
    };

    const removeGroup = async (group) => {
        if (!await filterGroups.remove(group)) return;
        setEditedGroup(null);
        if (filter.groupId === group.id) onChange(MARKER_FILTER_ALL);
    };

    return (
        <div className="map-filter">
            <div className="map-filter__kinds" role="group" aria-label="Art der Markierung">
                {KINDS.map((entry) => (
                    <button key={entry.kind} type="button" aria-pressed={filter.kind === entry.kind && filter.groupId == null}
                            onClick={() => onChange({ ...MARKER_FILTER_ALL, kind: entry.kind })}>
                        {entry.label}
                    </button>
                ))}
            </div>
            <select value={filter.flag} aria-label="Symbol" onChange={(event) => onChange({ ...filter, flag: event.target.value })}>
                <option value="">Alle Symbole</option>
                {symbols.map((symbol) => <option key={symbol.flag} value={symbol.flag}>{symbol.label}</option>)}
            </select>
            <div className="map-filter__groups">
                <select value={filter.groupId ?? ''} aria-label="Filtergruppe"
                        onChange={(event) => onChange({ ...MARKER_FILTER_ALL, groupId: event.target.value ? Number(event.target.value) : null })}>
                    <option value="">Keine Filtergruppe</option>
                    {filterGroups.groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
                </select>
                {chosenGroup && <button type="button" onClick={() => setEditedGroup(chosenGroup)} title="Filtergruppe ändern">✎</button>}
                <button type="button" onClick={() => setEditedGroup(NEW_GROUP)} title="Neue Filtergruppe">+ Gruppe</button>
            </div>
            {editedGroup && (
                <MapFilterGroupEditor key={editedGroup.id ?? 'new'} group={editedGroup} busy={filterGroups.status.busy}
                                      onSave={saveGroup} onRemove={removeGroup} onCancel={() => setEditedGroup(null)} />
            )}
            {filterGroups.status.message && <p className="map-panel__error">{filterGroups.status.message}</p>}
            <label className="map-filter__labels">
                <input type="checkbox" checked={showLabels} onChange={(event) => onToggleLabels(event.target.checked)} />
                Namen auf der Karte zeigen
            </label>
        </div>
    );
}
