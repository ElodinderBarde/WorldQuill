// Login log of the admin tools. Pure functions.

export const LOGIN_OUTCOME_LABEL = {
    SUCCESS: 'Erfolgreich',
    WRONG_CREDENTIALS: 'Falsche Anmeldedaten',
    EMAIL_NOT_CONFIRMED: 'E-Mail nicht bestätigt',
    LOCKED: 'Gesperrt',
    UNLOCKED: 'Sperre aufgehoben',
};

// From this number of failed logins in one day the admin page shows a warning.
export const FAILURE_WARNING_THRESHOLD = 10;

// Order matters: Edge and Opera also name Chrome, Chrome also names Safari.
const BROWSERS = [
    ['Edg/', 'Edge'],
    ['OPR/', 'Opera'],
    ['Firefox/', 'Firefox'],
    ['Chrome/', 'Chrome'],
    ['Safari/', 'Safari'],
];

/** Short name of the browser of a User-Agent; empty without User-Agent. */
export function browserName(userAgent) {
    if (!userAgent) return '';
    const match = BROWSERS.find(([marker]) => userAgent.includes(marker));
    return match ? match[1] : 'Anderer';
}

export const outcomeLabel = (outcome) => LOGIN_OUTCOME_LABEL[outcome] ?? outcome;

/** Warning text for many failures or locked names; null when everything is calm. */
export function loginWarning(overview) {
    if (!overview) return null;
    const parts = [];
    if (overview.failuresLastDay >= FAILURE_WARNING_THRESHOLD) {
        parts.push(`${overview.failuresLastDay} fehlgeschlagene Anmeldungen in den letzten 24 Stunden.`);
    }
    if (overview.lockedNames?.length > 0) {
        parts.push(`Gesperrt: ${overview.lockedNames.join(', ')}.`);
    }
    return parts.length > 0 ? parts.join(' ') : null;
}
