// Editable theme settings. Each setting is one CSS variable of core/ui/theme/theme.css.
// The settings dialog is built from this list, so a new setting needs only a new entry here
// (and its default in theme.css).

export const TOKEN_TYPE = {
    COLOR: 'color',
    RANGE: 'range',
    SELECT: 'select',
    IMAGE: 'image',
};

// Groups open and close in the settings dialog. hint: short explanation for users without IT background.
export const THEME_GROUPS = [
    {
        title: 'Schrift',
        tokens: [
            {
                key: 'font-family', label: 'Schriftart', type: TOKEN_TYPE.SELECT,
                defaultValue: 'system-ui, Avenir, Helvetica, Arial, sans-serif',
                hint: 'Gilt für die ganze Seite.',
                options: [
                    { value: 'system-ui, Avenir, Helvetica, Arial, sans-serif', label: 'Standard (klar)' },
                    { value: "Georgia, 'Palatino Linotype', 'Book Antiqua', serif", label: 'Buch (mit Serifen)' },
                    { value: 'Fraunces, Georgia, serif', label: 'Titel (mit Serifen, Fraunces)' },
                    { value: "Courgette, 'Segoe Script', cursive", label: 'Schwung (Schreibschrift, Courgette)' },
                    { value: "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive", label: 'Handschrift' },
                    { value: "Consolas, 'Courier New', monospace", label: 'Schreibmaschine' },
                ],
            },
            {
                key: 'font-size', label: 'Schriftgrösse', type: TOKEN_TYPE.RANGE, defaultValue: '16px', min: 12, max: 22, step: 1, unit: 'px',
                hint: 'Grösser ist am Spieltisch besser lesbar.',
            },
            { key: 'text-color', label: 'Textfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#f0f0f0' },
            { key: 'text-muted-color', label: 'Nebentext', type: TOKEN_TYPE.COLOR, defaultValue: '#a8a8a8', hint: 'Beschriftungen und Hinweise.' },
            {
                key: 'label-size', label: 'Beschriftung', type: TOKEN_TYPE.SELECT, defaultValue: '0.85rem',
                hint: 'Name eines Felds oder Werts, z. B. "Volk" vor dem Wert.',
                options: [
                    { value: '0.75rem', label: 'Klein' },
                    { value: '0.85rem', label: 'Normal' },
                    { value: '1rem', label: 'Wie Haupttext' },
                ],
            },
            {
                key: 'hint-size', label: 'Hinweis', type: TOKEN_TYPE.SELECT, defaultValue: '0.8rem',
                hint: 'Erklärungen, leere Listen, Zeitangaben.',
                options: [
                    { value: '0.7rem', label: 'Klein' },
                    { value: '0.8rem', label: 'Normal' },
                    { value: '0.9rem', label: 'Gross' },
                ],
            },
            {
                key: 'panel-title-size', label: 'Titel der Kacheln', type: TOKEN_TYPE.SELECT, defaultValue: '1.15rem',
                options: [
                    { value: '1rem', label: 'Klein' },
                    { value: '1.15rem', label: 'Normal' },
                    { value: '1.3rem', label: 'Gross' },
                ],
            },
            {
                key: 'entity-name-size', label: 'Name (NPC, Shop)', type: TOKEN_TYPE.SELECT, defaultValue: '1.5rem',
                options: [
                    { value: '1.25rem', label: 'Klein' },
                    { value: '1.5rem', label: 'Normal' },
                    { value: '1.8rem', label: 'Gross' },
                ],
            },
        ],
    },
    {
        title: 'Seite und Hintergrund',
        tokens: [
            { key: 'page-bg-color', label: 'Hintergrundfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#242424' },
            { key: 'page-bg-image', label: 'Hintergrundbild', type: TOKEN_TYPE.IMAGE, defaultValue: 'none', hint: 'Zum Beispiel eine Karte deiner Welt.' },
            {
                key: 'page-bg-size', label: 'Bildgrösse', type: TOKEN_TYPE.SELECT, defaultValue: 'cover',
                options: [
                    { value: 'cover', label: 'Füllen' },
                    { value: 'contain', label: 'Ganz zeigen' },
                    { value: 'auto', label: 'Originalgrösse' },
                ],
            },
            {
                key: 'page-bg-position', label: 'Bildausschnitt', type: TOKEN_TYPE.SELECT, defaultValue: 'center',
                options: [
                    { value: 'center', label: 'Mitte' },
                    { value: 'top', label: 'Oben' },
                    { value: 'bottom', label: 'Unten' },
                ],
            },
            {
                key: 'page-bg-attachment', label: 'Bild beim Scrollen', type: TOKEN_TYPE.SELECT, defaultValue: 'fixed',
                options: [
                    { value: 'fixed', label: 'bleibt stehen' },
                    { value: 'scroll', label: 'scrollt mit' },
                ],
            },
            {
                key: 'color-scheme', label: 'Bedienelemente', type: TOKEN_TYPE.SELECT, defaultValue: 'dark',
                hint: 'Farbe von Scrollbalken und Auswahllisten des Browsers.',
                options: [{ value: 'dark', label: 'Dunkel' }, { value: 'light', label: 'Hell' }],
            },
        ],
    },
    {
        title: 'Farben für Aktionen',
        tokens: [
            { key: 'accent-color', label: 'Akzentfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#646cff', hint: 'Markierungen, Links, ausgewählte Zeilen.' },
            { key: 'accent-text-color', label: 'Text auf Akzent', type: TOKEN_TYPE.COLOR, defaultValue: '#ffffff' },
            { key: 'success-color', label: 'Gut / Heilung', type: TOKEN_TYPE.COLOR, defaultValue: '#30a46c', hint: 'Grün: Erfolg, volle Trefferpunkte, guter Ruf.' },
            { key: 'danger-color', label: 'Warnung / Schaden', type: TOKEN_TYPE.COLOR, defaultValue: '#e5484d', hint: 'Rot: Fehler, Löschen, schlechter Ruf.' },
        ],
    },
    {
        title: 'Attributwerte',
        tokens: [
            { key: 'stat-mod-positive-color', label: 'Bonus (+1 und mehr)', type: TOKEN_TYPE.COLOR, defaultValue: '#30a46c', hint: 'Hintergrund des Modifikators unter einem Attributwert.' },
            { key: 'stat-mod-zero-color', label: 'Neutral (+0)', type: TOKEN_TYPE.COLOR, defaultValue: '#5a5a5a', hint: 'Eine ruhige Farbe: +0 ist weder gut noch schlecht.' },
            { key: 'stat-mod-negative-color', label: 'Malus (−1 und weniger)', type: TOKEN_TYPE.COLOR, defaultValue: '#e5484d' },
        ],
    },
    {
        title: 'Kacheln (Grid)',
        tokens: [
            { key: 'grid-item-bg-color', label: 'Hintergrund', type: TOKEN_TYPE.COLOR, defaultValue: '#202020' },
            { key: 'grid-item-opacity', label: 'Deckkraft', type: TOKEN_TYPE.RANGE, defaultValue: '0.9', min: 0, max: 1, step: 0.05, hint: 'Weniger = das Hintergrundbild scheint durch.' },
            { key: 'grid-item-outline-color', label: 'Rahmenfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#555555' },
            { key: 'grid-item-outline-width', label: 'Rahmenbreite', type: TOKEN_TYPE.RANGE, defaultValue: '1px', min: 0, max: 6, step: 1, unit: 'px' },
            { key: 'grid-item-text-color', label: 'Textfarbe', type: TOKEN_TYPE.COLOR, defaultValue: '#f0f0f0' },
            {
                key: 'page-padding', label: 'Seitenrand', type: TOKEN_TYPE.RANGE, defaultValue: '16px', min: 0, max: 48, step: 2, unit: 'px',
                hint: 'Abstand der Kacheln zur Navigation und zum Fensterrand, auf jeder Seite gleich.',
            },
            {
                key: 'panel-gap', label: 'Abstand zwischen Kacheln', type: TOKEN_TYPE.RANGE, defaultValue: '8px', min: 0, max: 24, step: 2, unit: 'px',
            },
        ],
    },
    {
        title: 'Knöpfe',
        tokens: [
            { key: 'button-bg-color', label: 'Hintergrund', type: TOKEN_TYPE.COLOR, defaultValue: '#1a1a1a' },
            { key: 'button-text-color', label: 'Text', type: TOKEN_TYPE.COLOR, defaultValue: '#f0f0f0' },
        ],
    },
    {
        title: 'Fenster und Eingabefelder',
        tokens: [
            { key: 'surface-color', label: 'Fenster, Dialoge', type: TOKEN_TYPE.COLOR, defaultValue: '#2c2c2c' },
            { key: 'border-color', label: 'Rahmen', type: TOKEN_TYPE.COLOR, defaultValue: '#555555' },
            { key: 'input-bg-color', label: 'Eingabefelder', type: TOKEN_TYPE.COLOR, defaultValue: '#1e1e1e' },
            {
                key: 'input-opacity', label: 'Eingabefelder: Deckkraft', type: TOKEN_TYPE.RANGE, defaultValue: '1', min: 0, max: 1, step: 0.05,
                hint: 'Weniger = das Hintergrundbild scheint durch die Textfelder.',
            },
            {
                key: 'control-padding-y', label: 'Grösse von Knöpfen und Feldern', type: TOKEN_TYPE.SELECT, defaultValue: '0.4rem',
                options: [
                    { value: '0.25rem', label: 'Kompakt' },
                    { value: '0.4rem', label: 'Normal' },
                    { value: '0.6rem', label: 'Gross (Touch)' },
                ],
            },
            { key: 'radius', label: 'Ecken rund', type: TOKEN_TYPE.RANGE, defaultValue: '8px', min: 0, max: 20, step: 1, unit: 'px', hint: '0 = eckig.' },
            {
                key: 'shadow', label: 'Schatten', type: TOKEN_TYPE.SELECT, defaultValue: '0 2px 8px rgba(0, 0, 0, 0.35)',
                options: [
                    { value: 'none', label: 'Kein' },
                    { value: '0 1px 4px rgba(0, 0, 0, 0.25)', label: 'Leicht' },
                    { value: '0 2px 8px rgba(0, 0, 0, 0.35)', label: 'Normal' },
                    { value: '0 6px 18px rgba(0, 0, 0, 0.55)', label: 'Stark' },
                ],
            },
        ],
    },
    {
        title: 'Tabellen',
        tokens: [
            {
                key: 'table-bg-color', label: 'Hintergrund', type: TOKEN_TYPE.COLOR, defaultValue: '#202020',
            },
            {
                key: 'table-opacity', label: 'Deckkraft', type: TOKEN_TYPE.RANGE, defaultValue: '0', min: 0, max: 1, step: 0.05,
                hint: '0 = die Kachel scheint durch (wie bisher). Die Kopfzeile bleibt deckend, damit sie beim Scrollen lesbar ist.',
            },
            {
                key: 'table-header-accent', label: 'Kopfzeile: Akzent', type: TOKEN_TYPE.RANGE, defaultValue: '30%',
                min: 0, max: 100, step: 5, unit: '%', hint: 'Wie stark die Kopfzeile die Akzentfarbe zeigt. 0 = Fensterfarbe.',
            },
            {
                key: 'table-stripes', label: 'Streifen', type: TOKEN_TYPE.SELECT, defaultValue: '4%',
                hint: 'Jede zweite Zeile etwas heller: lange Listen sind leichter zu lesen.',
                options: [
                    { value: '0%', label: 'Keine' },
                    { value: '4%', label: 'Leicht' },
                    { value: '9%', label: 'Deutlich' },
                ],
            },
            {
                key: 'table-column-lines', label: 'Linien', type: TOKEN_TYPE.SELECT, defaultValue: 'var(--rq-border-color)',
                options: [
                    { value: 'var(--rq-border-color)', label: 'Gitter' },
                    { value: 'transparent', label: 'Nur Zeilen' },
                ],
            },
            {
                key: 'table-cell-padding', label: 'Abstand', type: TOKEN_TYPE.SELECT, defaultValue: '6px 8px',
                options: [
                    { value: '3px 6px', label: 'Kompakt' },
                    { value: '6px 8px', label: 'Normal' },
                    { value: '10px 12px', label: 'Luftig' },
                ],
            },
            {
                key: 'table-font-size', label: 'Schriftgrösse', type: TOKEN_TYPE.SELECT, defaultValue: '0.9rem',
                options: [
                    { value: '0.8rem', label: 'Klein' },
                    { value: '0.9rem', label: 'Normal' },
                    { value: '1rem', label: 'Gross' },
                ],
            },
        ],
    },
    {
        title: 'Welt-Baum: Hauptgruppen',
        tokens: [
            { key: 'world-settlements-color', label: 'Ortschaften', type: TOKEN_TYPE.COLOR, defaultValue: '#30a46c', hint: 'Farbiger Balken links neben der Gruppe.' },
            { key: 'world-religions-color', label: 'Religionen', type: TOKEN_TYPE.COLOR, defaultValue: '#8e4ec6' },
            { key: 'world-clans-color', label: 'Clans', type: TOKEN_TYPE.COLOR, defaultValue: '#f76b15' },
            { key: 'world-parties-color', label: 'Partys', type: TOKEN_TYPE.COLOR, defaultValue: '#12a594' },
            { key: 'world-npcs-color', label: 'Alle NPCs', type: TOKEN_TYPE.COLOR, defaultValue: '#ffd60a' },
            { key: 'world-quests-color', label: 'Alle Quests', type: TOKEN_TYPE.COLOR, defaultValue: '#e5484d' },
        ],
    },
    {
        title: 'Notizen (Pergament)',
        tokens: [
            { key: 'parchment-bg-color', label: 'Pergament', type: TOKEN_TYPE.COLOR, defaultValue: '#ead9b0' },
            { key: 'parchment-edge-color', label: 'Rand', type: TOKEN_TYPE.COLOR, defaultValue: '#a07a45' },
            { key: 'parchment-text-color', label: 'Schrift', type: TOKEN_TYPE.COLOR, defaultValue: '#2b2116' },
            { key: 'parchment-link-color', label: 'Links', type: TOKEN_TYPE.COLOR, defaultValue: '#7a2410' },
            { key: 'parchment-roller-color', label: 'Rollen', type: TOKEN_TYPE.COLOR, defaultValue: '#6b4a2b' },
        ],
    },
];

export const THEME_TOKENS = THEME_GROUPS.flatMap((group) => group.tokens);

export const DEFAULT_THEME = Object.fromEntries(THEME_TOKENS.map((token) => [token.key, token.defaultValue]));

export const cssVariableName = (key) => `--rq-${key}`;
