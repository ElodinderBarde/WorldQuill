// Rules of the feedback form in the tab "Info". Pure functions; the backend checks the same limits.

export const FEEDBACK_KIND = { SUGGESTION: 'SUGGESTION', BUG: 'BUG' };

export const FEEDBACK_KIND_LABEL = { [FEEDBACK_KIND.SUGGESTION]: 'Vorschlag', [FEEDBACK_KIND.BUG]: 'Fehler' };

// Same value as FeedbackEntry.MAX_TEXT_LENGTH in the backend.
export const MAX_FEEDBACK_LENGTH = 2000;

export const ALL_KINDS = '';

export function canSendFeedback(text) {
    const trimmed = text.trim();
    return trimmed.length > 0 && trimmed.length <= MAX_FEEDBACK_LENGTH;
}

/** kind ALL_KINDS shows every entry. */
export function filterFeedback(entries, kind) {
    return kind === ALL_KINDS ? entries : entries.filter((entry) => entry.kind === kind);
}
