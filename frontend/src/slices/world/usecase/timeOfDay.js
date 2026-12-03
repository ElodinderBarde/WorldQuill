// Times of day of a world (MORNING, NOON, EVENING, NIGHT). Pure functions.

export const TIMES_OF_DAY = [
    { key: 'MORNING', label: 'Morgen' },
    { key: 'NOON', label: 'Mittag' },
    { key: 'EVENING', label: 'Abend' },
    { key: 'NIGHT', label: 'Nacht' },
];

export const DEFAULT_TIME_OF_DAY = TIMES_OF_DAY[0].key;

export const timeOfDayLabel = (key) => TIMES_OF_DAY.find((time) => time.key === key)?.label ?? key;

/** The next part of the day; after the night a new day starts with the morning. */
export function nextTimeOfDay(key) {
    const index = TIMES_OF_DAY.findIndex((time) => time.key === key);
    return TIMES_OF_DAY[(index + 1) % TIMES_OF_DAY.length].key;
}

/** Time of day of the world with this id; worlds of an older backend have none: the morning. */
export const timeOfDayOfWorld = (worlds, worldId) => worlds.find((world) => world.id === worldId)?.timeOfDay ?? DEFAULT_TIME_OF_DAY;
