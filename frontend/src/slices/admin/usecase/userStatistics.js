// Statistics of the testers on the admin page: columns, filter and sum. Pure functions.

/** Columns in display order; key = activity of the backend (UserActivity). */
export const ACTIVITY_COLUMNS = [
    { key: 'WORLDS', label: 'Welten' },
    { key: 'NOTES', label: 'Notizen' },
    { key: 'QUESTS', label: 'Quests' },
    { key: 'NPCS', label: 'NPCs' },
    { key: 'NPCS_FROM_GENERATOR', label: 'davon generiert' },
    { key: 'SHOPS', label: 'Shops' },
    { key: 'PLAYER_CHARACTERS', label: 'Charaktere' },
    { key: 'ENCOUNTERS', label: 'Begegnungen' },
    { key: 'MAP_MARKERS', label: 'Markierungen' },
    { key: 'LOG_ENTRIES', label: 'Log-Einträge' },
    { key: 'DRAWN_MAPS', label: 'Karten (Map Maker)' },
    { key: 'SHARED_LIST_ENTRIES', label: 'Listen-Einträge' },
];

export const ALL_USERS = 'ALL';
export const ONLY_TESTERS = 'TESTERS';

/** Rows of the filter: every user, the testers, or one user (filter = user id as text). */
export function filterStatistics(rows, filter) {
    if (filter === ALL_USERS) return rows;
    if (filter === ONLY_TESTERS) return rows.filter((row) => row.role === 'TESTER');
    return rows.filter((row) => String(row.userId) === filter);
}

/** Sum per activity over the rows. */
export function statisticsTotal(rows) {
    return Object.fromEntries(ACTIVITY_COLUMNS.map(({ key }) => [key, rows.reduce((sum, row) => sum + (row.counts[key] ?? 0), 0)]));
}
