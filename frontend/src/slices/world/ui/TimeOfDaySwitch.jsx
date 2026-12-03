import { useState } from 'react';
import { changeTimeOfDay } from '../framework/api/worldGateway.js';
import { TIMES_OF_DAY, nextTimeOfDay, timeOfDayLabel, timeOfDayOfWorld } from '../usecase/timeOfDay.js';
import { useWorlds } from '../usecase/worldsContext.js';
import './TimeOfDaySwitch.css';

/** Navbar: current time of day of the active world; "»" moves on to the next part of the day. */
export default function TimeOfDaySwitch() {
    const { worlds, activeWorldId, reloadWorlds } = useWorlds();
    const [busy, setBusy] = useState(false);
    if (activeWorldId == null) return null;
    const current = timeOfDayOfWorld(worlds, activeWorldId);

    const change = async (timeOfDay) => {
        setBusy(true);
        try {
            await changeTimeOfDay(activeWorldId, timeOfDay);
            await reloadWorlds();
        } catch (err) {
            console.error('Tageszeit nicht gespeichert:', err);
        } finally {
            setBusy(false);
        }
    };

    return (
        <span className="time-of-day-switch" title="Tageszeit der aktiven Welt">
            <select value={current} disabled={busy} aria-label="Tageszeit" onChange={(event) => change(event.target.value)}>
                {TIMES_OF_DAY.map((time) => <option key={time.key} value={time.key}>{time.label}</option>)}
            </select>
            <button type="button" disabled={busy} onClick={() => change(nextTimeOfDay(current))}
                    title={`Weiter zu: ${timeOfDayLabel(nextTimeOfDay(current))}`} aria-label="Nächste Tageszeit">»</button>
        </span>
    );
}
