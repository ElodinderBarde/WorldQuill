import { RotateCcw } from 'lucide-react';

import { Message } from '@/slices/maps/ui/common/Controls.jsx';
import { DAY_TIMES, givesLodging, MAX_GUEST_WEIGHT, toggledTimes } from '../usecase/dayRoutine.js';
import { useDayRoutines } from '../usecase/useDayRoutines.js';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

/**
 * List "Tagesablauf": per shop type, when its staff works and when inhabitants come as guests. Publishing a map
 * plans the day of its NPCs with it. Without own rule the default of the code applies; "Standard" returns to it.
 */
export default function DayRoutineList() {
    const { routines, loading, error, savingId, save, reset, clearError } = useDayRoutines();
    return (
        <section className="mm-panel" aria-labelledby="sr-routines-title">
            <div className="mm-panel__head">
                <h2 id="sr-routines-title" className="mm-section-title">Tagesablauf der Ladentypen</h2>
            </div>
            <p className="mm-hint">
                Beim Veröffentlichen einer Karte arbeitet das Personal zu den angekreuzten Arbeitszeiten in seinem Laden.
                Einwohner ohne Arbeit gehen zu den Gästezeiten als Gäste in einen Laden; eine höhere Anziehung zieht mehr
                Gäste an. Nachts sind alle Einwohner zu Hause. Läden mit Gästen in der Nacht beherbergen Reisende.
                Jede Änderung gilt sofort, nur für Ihre Welten.
            </p>
            <Message onClose={clearError}>{error}</Message>
            {loading && <Skeleton lines={4} label="Tagesablauf wird geladen …" />}
            {!loading && routines.length === 0 && <p className="mm-empty">Es gibt noch keinen Ladentyp.</p>}
            {!loading && routines.length > 0 && (
                <table className="rq-table sr-table sr-routines">
                    <thead>
                        <tr>
                            <th>Ladentyp</th>
                            <th>Arbeitszeit</th>
                            <th>Gäste</th>
                            <th>Anziehung (0 bis {MAX_GUEST_WEIGHT})</th>
                            <th>Regel</th>
                        </tr>
                    </thead>
                    <tbody>
                        {routines.map((routine) => (
                            <RoutineRow key={routine.shopTypeId} routine={routine} busy={savingId === routine.shopTypeId}
                                        onSave={(change) => save(routine, change)} onReset={() => reset(routine)} />
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}

function RoutineRow({ routine, busy, onSave, onReset }) {
    return (
        <tr>
            <td>
                {routine.shopTypeName}
                {givesLodging(routine) && <span className="sr-badge">Unterkunft</span>}
            </td>
            <td><TimeChecks name="Arbeitszeit" times={routine.workTimes} busy={busy}
                            onToggle={(time) => onSave({ workTimes: toggledTimes(routine.workTimes, time) })} /></td>
            <td><TimeChecks name="Gäste" times={routine.guestTimes} busy={busy}
                            onToggle={(time) => onSave({ guestTimes: toggledTimes(routine.guestTimes, time) })} /></td>
            <td>
                <input type="number" min="0" max={MAX_GUEST_WEIGHT} step="1" className="sr-routines__weight"
                       defaultValue={routine.guestWeight} key={`${routine.shopTypeId}-${routine.guestWeight}`} disabled={busy}
                       aria-label={`Anziehung ${routine.shopTypeName}`}
                       onBlur={(event) => {
                           if (Number(event.target.value) !== routine.guestWeight) onSave({ guestWeight: event.target.value });
                       }} />
            </td>
            <td>
                {routine.custom
                    ? (
                        <button type="button" className="mm-button" onClick={onReset} disabled={busy} title="Zurück zum Standard des Programms">
                            <RotateCcw size={14} aria-hidden="true" /> Standard
                        </button>
                    )
                    : <span className="mm-muted">Standard</span>}
            </td>
        </tr>
    );
}

function TimeChecks({ name, times, busy, onToggle }) {
    return (
        <span className="sr-routines__times">
            {DAY_TIMES.map((time) => (
                <label key={time.key} className="mm-check">
                    <input type="checkbox" checked={times.includes(time.key)} disabled={busy}
                           aria-label={`${name} ${time.label}`} onChange={() => onToggle(time.key)} />
                    {time.label}
                </label>
            ))}
        </span>
    );
}
