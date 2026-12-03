import { useState } from 'react';
import { toLocationDisplayName } from '@/slices/world/adapter/locationConverter.js';
import { timeOfDayLabel, timeOfDayOfWorld } from '@/slices/world/usecase/timeOfDay.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { useNpcDayRoutine } from '../../usecase/useNpcDayRoutine.js';

const toId = (value) => (value === '' ? null : Number(value));

/** One time of day: place (select, saves at once) and position inside it (saves when the field is left). */
function DayRow({ entry, isNow, locations, onSave }) {
    const [position, setPosition] = useState(entry.position ?? '');
    const savePosition = () => {
        if (position.trim() !== (entry.position ?? '')) onSave(entry.timeOfDay, entry.locationId, position);
    };

    return (
        <tr className={isNow ? 'npc-day-routine__now' : ''}>
            <th scope="row">{timeOfDayLabel(entry.timeOfDay)}{isNow && ' (jetzt)'}</th>
            <td>
                <select value={entry.locationId ?? ''} aria-label={`Ort ${timeOfDayLabel(entry.timeOfDay)}`}
                        onChange={(event) => onSave(entry.timeOfDay, toId(event.target.value), position)}>
                    <option value="">— kein Ort —</option>
                    {locations.map((location) => (
                        <option key={location.locationId} value={location.locationId}>{toLocationDisplayName(location)}</option>
                    ))}
                </select>
            </td>
            <td>
                <input value={position} maxLength={100} placeholder="z. B. an der Theke" aria-label={`Position ${timeOfDayLabel(entry.timeOfDay)}`}
                       onChange={(event) => setPosition(event.target.value)} onBlur={savePosition}
                       onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
            </td>
        </tr>
    );
}

/** Where the NPC is in the morning, at noon, in the evening and at night; marks the current time of its world. */
export default function NpcDayRoutine({ npc, locations }) {
    const { routine, message, save } = useNpcDayRoutine(npc.npcId);
    const { worlds, activeWorldId } = useWorlds();
    const now = timeOfDayOfWorld(worlds, npc.campaignId ?? activeWorldId);
    const sortedLocations = sortedByLabel(locations, toLocationDisplayName);

    return (
        <section className="npc-card npc-day-routine">
            <h3>Tagesablauf</h3>
            {message && <p className="npc-edit__error" role="alert">{message}</p>}
            <table>
                <tbody>
                    {routine.map((entry) => (
                        <DayRow key={`${entry.timeOfDay}-${entry.locationId}-${entry.position}`} entry={entry} isNow={entry.timeOfDay === now}
                                locations={sortedLocations} onSave={save} />
                    ))}
                </tbody>
            </table>
        </section>
    );
}
