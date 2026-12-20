// Figures and default layout of the dashboard. Pure functions.

export const DASHBOARD_FIGURE = Object.freeze({
    QUESTS_ACTIVE: 'QUESTS_ACTIVE', QUESTS_DONE: 'QUESTS_DONE', ENEMIES_DEFEATED: 'ENEMIES_DEFEATED',
    PLAYERS_DIED: 'PLAYERS_DIED', SESSIONS: 'SESSIONS', ITEMS_HANDED_OUT: 'ITEMS_HANDED_OUT',
    MONSTERS_FOUGHT: 'MONSTERS_FOUGHT', NPCS_MET: 'NPCS_MET', NOTES: 'NOTES', NOTE_WORDS: 'NOTE_WORDS',
});

/** Label and source of each figure, in the order of the default layout. */
export const FIGURES = [
    { figure: DASHBOARD_FIGURE.SESSIONS, label: 'Sessions', source: 'Knopf «+1» nach jeder Sitzung' },
    { figure: DASHBOARD_FIGURE.QUESTS_ACTIVE, label: 'Aktive Quests', source: 'Questboard' },
    { figure: DASHBOARD_FIGURE.QUESTS_DONE, label: 'Abgeschlossene Quests', source: 'Questboard' },
    { figure: DASHBOARD_FIGURE.NPCS_MET, label: 'NPCs getroffen', source: 'Knopf «Getroffen» auf der Startseite' },
    { figure: DASHBOARD_FIGURE.ENEMIES_DEFEATED, label: 'Besiegte Gegner', source: 'Kampftracker (Kampfende)' },
    { figure: DASHBOARD_FIGURE.MONSTERS_FOUGHT, label: 'Bekämpfte Monster', source: 'Kampftracker (Kampfende)' },
    { figure: DASHBOARD_FIGURE.PLAYERS_DIED, label: 'Gestorbene Spieler', source: 'von Hand' },
    { figure: DASHBOARD_FIGURE.ITEMS_HANDED_OUT, label: 'Übergebene Items', source: 'Spiel-Log (Item-Übergaben)' },
    { figure: DASHBOARD_FIGURE.NOTES, label: 'Notizen', source: 'Weltnotizen, immer alle Welten' },
    { figure: DASHBOARD_FIGURE.NOTE_WORDS, label: 'Wörter in Notizen', source: 'Weltnotizen, immer alle Welten (ungefähr)' },
];

export const DASHBOARD_COLUMNS = 12;
const TILE_WIDTH = 1;
const TILE_HEIGHT = 2;
// Columns from the layout file "layout/layout-dashboardjson.json" (2026-12-20): one row, columns 4 and 9 stay free.
const TILE_COLUMN = Object.freeze({
    SESSIONS: 0, PLAYERS_DIED: 1, QUESTS_ACTIVE: 2, QUESTS_DONE: 3, ENEMIES_DEFEATED: 5, MONSTERS_FOUGHT: 6,
    ITEMS_HANDED_OUT: 7, NPCS_MET: 8, NOTE_WORDS: 10, NOTES: 11,
});

/** Default layout: all tiles in the first row. */
export const DASHBOARD_LAYOUT = FIGURES.map((entry) => ({
    id: entry.figure,
    label: entry.label,
    x: TILE_COLUMN[entry.figure],
    y: 0,
    w: TILE_WIDTH,
    h: TILE_HEIGHT,
}));

/** Scope of the figures. */
export const DASHBOARD_SCOPE = Object.freeze({ WORLD: 'WORLD', ALL: 'ALL' });

/** World of the request: the active world, or null for all worlds (also when no world is active). */
export const scopeWorldId = (scope, activeWorldId) => (scope === DASHBOARD_SCOPE.WORLD ? activeWorldId ?? null : null);

/** Copy of the list with one changed figure. In the scope "all worlds" the answer of one world changes the total by delta. */
export function withAdjusted(values, saved, delta, scope) {
    return values.map((value) => {
        if (value.figure !== saved.figure) return value;
        if (scope === DASHBOARD_SCOPE.WORLD || !saved.perWorld) return saved;
        return { ...value, storedValue: value.storedValue + delta, total: value.total + delta };
    });
}
