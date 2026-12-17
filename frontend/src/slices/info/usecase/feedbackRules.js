// Rules of the feedback list in the tab "Info". Pure functions; the backend checks the same limits.

export const FEEDBACK_KIND = { SUGGESTION: 'SUGGESTION', BUG: 'BUG' };

export const FEEDBACK_KIND_LABEL = { [FEEDBACK_KIND.SUGGESTION]: 'Vorschlag', [FEEDBACK_KIND.BUG]: 'Fehler' };

// Same keys as the enum FeedbackPage in the backend; the order is the order of the navigation.
// The label is also the page heading of the TODO list ("### Karte"): keep it short and stable.
export const FEEDBACK_PAGE_LABEL = {
    HOME: 'Home',
    MAP: 'Karte',
    PLAYERS: 'Players',
    MONSTER: 'Monster',
    REPUTATION: 'Ruf',
    QUESTS: 'Questboard',
    LOG: 'Log',
    DASHBOARD: 'Dashboard',
    CHAT: 'Chat',
    WORLD: 'Welt',
    GUIDE: 'Guide',
    MAPS: 'Karten',
    MAP_MAKER: 'Map Maker',
    NPC: "NPC's",
    GENERATOR: 'Generator',
    CLAN: 'Clan',
    SHOPS: 'Shops',
    ITEMS: 'Itemboard',
    INFO: 'Info',
    ADMIN: 'Admin',
    SERVER: 'Server',
    SETTINGS: 'Einstellungen',
    LOGIN: 'Login',
    OTHER: 'Anderes',
};

// Explanation in the page selection only, where the short label is not clear.
const FEEDBACK_PAGE_HINT = {
    MAP: 'grosse Karte der Ortschaft auf Home',
    WORLD: 'Weltnotizen',
    MAPS: 'Liste der gezeichneten Karten',
    SERVER: 'Betrieb, Updates, Sicherung',
};

/** Options of a page selection: [{ value, label }], label with explanation where needed. */
export const FEEDBACK_PAGE_OPTIONS = Object.entries(FEEDBACK_PAGE_LABEL).map(([value, label]) => ({
    value,
    label: FEEDBACK_PAGE_HINT[value] ? `${label} (${FEEDBACK_PAGE_HINT[value]})` : label,
}));

// Same value as FeedbackEntry.MAX_TEXT_LENGTH and FeedbackComment.MAX_TEXT_LENGTH in the backend.
export const MAX_FEEDBACK_LENGTH = 2000;

// Filter value "every kind" / "every page"; as page of a new entry: no page (general).
export const ALL_KINDS = '';
export const ALL_PAGES = '';
export const NO_PAGE = '';
// Filter value for entries without page.
export const GENERAL_PAGE = 'GENERAL';

export const FEEDBACK_ORDER = { NEWEST: 'NEWEST', VOTES: 'VOTES' };

export const FEEDBACK_ORDER_LABEL = { [FEEDBACK_ORDER.NEWEST]: 'Neueste', [FEEDBACK_ORDER.VOTES]: 'Stimmen' };

export const DEFAULT_FEEDBACK_VIEW = { kind: ALL_KINDS, page: ALL_PAGES, order: FEEDBACK_ORDER.NEWEST, hideSeen: false };

export function canSendFeedback(text) {
    const trimmed = text.trim();
    return trimmed.length > 0 && trimmed.length <= MAX_FEEDBACK_LENGTH;
}

export function pageLabel(page) {
    return page ? FEEDBACK_PAGE_LABEL[page] ?? page : null;
}

function matchesPage(entry, page) {
    if (page === ALL_PAGES) return true;
    return page === GENERAL_PAGE ? !entry.page : entry.page === page;
}

/**
 * Filters and sorts the entries for the list. The input is newest first (backend order);
 * VOTES sorts by votes and keeps the newest first among equal votes.
 *
 * @param {{ kind: string, page: string, order: string, hideSeen: boolean }} view
 */
export function feedbackView(entries, view) {
    const shown = entries.filter((entry) => (view.kind === ALL_KINDS || entry.kind === view.kind)
        && matchesPage(entry, view.page)
        && !(view.hideSeen && entry.seen));
    return view.order === FEEDBACK_ORDER.VOTES ? [...shown].sort((a, b) => b.votes - a.votes) : shown;
}
