// List "Tagesablauf" of the settlement rules: when the staff of a shop type works and when guests come.

/** Times of day in the order of the day (backend: world.entity.TimeOfDay). */
export const DAY_TIMES = Object.freeze([
    { key: 'MORNING', label: 'Morgen' },
    { key: 'NOON', label: 'Mittag' },
    { key: 'EVENING', label: 'Abend' },
    { key: 'NIGHT', label: 'Nacht' },
]);

/** Attraction of a shop for guests (backend: DayRoutineRule.MAX_GUEST_WEIGHT). */
export const MAX_GUEST_WEIGHT = 10;

const ORDER = DAY_TIMES.map((time) => time.key);

/** The times with the time added or removed, in the order of the day. */
export function toggledTimes(times, time) {
    const next = times.includes(time) ? times.filter((entry) => entry !== time) : [...times, time];
    return next.toSorted((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
}

/** Body of the PUT request; the weight is a whole number from 0 to MAX_GUEST_WEIGHT. */
export function routineRequest(routine) {
    const weight = Math.round(Number(routine.guestWeight));
    return {
        workTimes: routine.workTimes,
        guestTimes: routine.guestTimes,
        guestWeight: Number.isFinite(weight) ? Math.min(MAX_GUEST_WEIGHT, Math.max(0, weight)) : 0,
    };
}

/** True when travellers sleep there: guests at night. */
export const givesLodging = (routine) => routine.guestWeight > 0 && routine.guestTimes.includes('NIGHT');
