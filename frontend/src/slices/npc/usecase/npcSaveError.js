// Messages for a failed save of a new NPC. Before, the form showed only "Fehler beim Erstellen des NPCs."
// and the user did not learn why (the backend reason was only in the console).

const HTTP_SERVER_ERROR = 500;

/** Error of one list entry (e.g. a new first name) that the form creates before the NPC. */
export class PresetEntryError extends Error {
    constructor(value, cause) {
        super(`Der Eintrag „${value}“ konnte nicht angelegt werden: ${reasonOf(cause)}`);
        this.name = 'PresetEntryError';
        this.cause = cause;
    }
}

/** The reason for the user: the backend message, or a text for a network or server error. */
export function reasonOf(err) {
    if (err instanceof PresetEntryError) return err.message;
    // fetch rejects with a TypeError when the server is not reachable.
    if (err instanceof TypeError) return 'Keine Verbindung zum Server. Bitte die Internetverbindung prüfen.';
    if (err?.name === 'AbortError') return 'Der Server antwortet nicht. Bitte später erneut versuchen.';
    if (err?.status >= HTTP_SERVER_ERROR) return 'Fehler auf dem Server. Bitte später erneut versuchen.';
    return err?.message || 'Unbekannter Fehler.';
}

/** Full text of the message box. */
export const npcSaveFailureMessage = (err) => `Der NPC wurde nicht erstellt.\n${reasonOf(err)}`;
