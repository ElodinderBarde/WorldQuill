import { useState } from 'react';
import { SYMBOL_GROUPS, flagIcon } from '../adapter/mapMarkerView.js';

const MAX_NAME_LENGTH = 40;

/** Name and symbols of a filter group; the symbols are checkboxes in the groups of the flag picker. */
export default function MapFilterGroupEditor({ group, busy, onSave, onRemove, onCancel }) {
    const [name, setName] = useState(group.name ?? '');
    const [flags, setFlags] = useState(() => new Set(group.flags ?? []));
    const valid = name.trim().length > 0 && flags.size > 0;

    const toggle = (key) => setFlags((current) => {
        const next = new Set(current);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
    });

    return (
        <form className="map-filter-group-editor" onSubmit={(event) => {
            event.preventDefault();
            if (valid) onSave({ ...group, name: name.trim(), flags: [...flags] });
        }}>
            <label>Name der Filtergruppe
                <input value={name} maxLength={MAX_NAME_LENGTH} autoFocus placeholder="z. B. Einkaufen"
                       onChange={(event) => setName(event.target.value)} />
            </label>
            {SYMBOL_GROUPS.map((symbolGroup) => {
                const chosen = symbolGroup.flags.filter((flag) => flags.has(flag.key)).length;
                return (
                    <details key={symbolGroup.title} className="map-flag-group" open={chosen > 0}>
                        <summary>{symbolGroup.title} ({chosen} von {symbolGroup.flags.length})</summary>
                        <div className="map-filter-group-editor__symbols">
                            {symbolGroup.flags.map((flag) => (
                                <label key={flag.key}>
                                    <input type="checkbox" checked={flags.has(flag.key)} onChange={() => toggle(flag.key)} />
                                    {flagIcon(flag.key) && <img src={flagIcon(flag.key)} alt="" />}
                                    {flag.label}
                                </label>
                            ))}
                        </div>
                    </details>
                );
            })}
            <div className="map-marker-form__actions">
                <button type="submit" disabled={!valid || busy}>Speichern</button>
                {group.id && <button type="button" className="map-marker-details__remove" onClick={() => onRemove(group)}>Löschen</button>}
                <button type="button" onClick={onCancel}>Abbrechen</button>
            </div>
        </form>
    );
}
