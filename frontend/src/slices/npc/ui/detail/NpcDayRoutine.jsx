import { useState } from 'react';
import { toLocationDisplayName } from '@/slices/world/adapter/locationConverter.js';
import { timeOfDayLabel, timeOfDayOfWorld } from '@/slices/world/usecase/timeOfDay.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { parseTarget, targetOptions, targetValue } from '../../adapter/npcDayRoutineView.js';
import { useNpcDayRoutine } from '../../usecase/useNpcDayRoutine.js';
import { usePlaceMarkers } from '../../usecase/usePlaceMarkers.js';

const toId = (value) => (value === '' ? null : Number(value));

/** What the NPC does at this time (DayActivity of the backend); the empty value means "not set". */
const ACTIVITY_OPTIONS = [
    { value: 'WORK', label: 'Arbeit' },
    { value: 'GUEST', label: 'Gast' },
    { value: 'ROAMING', label: 'Umherziehend' },
    { value: 'HOME', label: 'Zuhause' },
];

/** Shops and markers of the chosen place; the place only filters, the target says where exactly. */
function TargetSelect({ entry, label, worldId, shops, onChange }) {
    const markers = usePlaceMarkers(entry.locationId);
    const options = targetOptions({ locationId: entry.locationId, worldId, shops, markers });
    const empty = options.shops.length === 0 && options.markers.length === 0;

    return (
        <select value={targetValue(entry)} aria-label={`Wo genau ${label}`} disabled={empty && targetValue(entry) === ''}
                onChange={(event) => onChange(parseTarget(event.target.value))}>
            <option value="">{empty ? '— keine Shops oder Markierungen —' : '— nur Ort —'}</option>
            {options.shops.length > 0 && (
                <optgroup label="Shops">
                    {options.shops.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </optgroup>
            )}
            {options.markers.length > 0 && (
                <optgroup label="Markierungen der Karte">
                    {options.markers.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </optgroup>
            )}
        </select>
    );
}

/** One time of day: place (filter), target (shop or marker) and position inside it. Selects save at once, the position when the field is left. */
function DayRow({ entry, isNow, locations, worldId, shops, onSave }) {
    const [position, setPosition] = useState(entry.position ?? '');
    const label = timeOfDayLabel(entry.timeOfDay);
    // The activity goes with every save: the server replaces the whole entry.
    const place = { locationId: entry.locationId, shopId: entry.shopId, markerId: entry.markerId, activity: entry.activity ?? null };
    const save = (changes) => onSave(entry.timeOfDay, { ...place, position, ...changes });
    const savePosition = () => {
        if (position.trim() !== (entry.position ?? '')) save({});
    };

    return (
        <tr className={isNow ? 'npc-day-routine__now' : ''}>
            <th scope="row">{label}{isNow && ' (jetzt)'}</th>
            <td>
                <select value={entry.locationId ?? ''} aria-label={`Ort ${label}`}
                        onChange={(event) => save({ locationId: toId(event.target.value), shopId: null, markerId: null })}>
                    <option value="">— kein Ort —</option>
                    {locations.map((location) => (
                        <option key={location.locationId} value={location.locationId}>{toLocationDisplayName(location)}</option>
                    ))}
                </select>
            </td>
            <td>
                <TargetSelect entry={entry} label={label} worldId={worldId} shops={shops} onChange={save} />
            </td>
            <td>
                <select value={entry.activity ?? ''} aria-label={`Art ${label}`}
                        onChange={(event) => save({ activity: event.target.value === '' ? null : event.target.value })}>
                    <option value="">—</option>
                    {ACTIVITY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
            </td>
            <td>
                <input value={position} maxLength={100} placeholder="z. B. an der Theke" aria-label={`Position ${label}`}
                       onChange={(event) => setPosition(event.target.value)} onBlur={savePosition}
                       onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
            </td>
        </tr>
    );
}

/** Where the NPC is in the morning, at noon, in the evening and at night; marks the current time of its world. */
export default function NpcDayRoutine({ npc, locations, shops }) {
    const { routine, message, save } = useNpcDayRoutine(npc.npcId);
    const { worlds, activeWorldId } = useWorlds();
    const worldId = npc.campaignId ?? activeWorldId;
    const now = timeOfDayOfWorld(worlds, worldId);
    const sortedLocations = sortedByLabel(locations, toLocationDisplayName);

    return (
        <section className="npc-card npc-day-routine">
            <h3>Tagesablauf</h3>
            {message && <p className="npc-edit__error" role="alert">{message}</p>}
            <table>
                <thead>
                    <tr><th scope="col">Zeit</th><th scope="col">Ort</th><th scope="col">Wo genau</th><th scope="col">Art</th><th scope="col">Position</th></tr>
                </thead>
                <tbody>
                    {routine.map((entry) => (
                        <DayRow key={`${entry.timeOfDay}-${entry.locationId}-${entry.shopId}-${entry.markerId}-${entry.position}-${entry.activity}`}
                                entry={entry} isNow={entry.timeOfDay === now} locations={sortedLocations}
                                worldId={worldId} shops={shops} onSave={save} />
                    ))}
                </tbody>
            </table>
        </section>
    );
}
