// Checks of an own source book before the upload; the backend checks the same (OwnSourceBookInteractor).
// The browser checks first because a proxy breaks off a too large upload with a bare network error.

const MEGABYTE = 1024 * 1024;
const PDF_SUFFIX = '.pdf';
const PDF_TYPE = 'application/pdf';
export const MAX_NAME_LENGTH = 100;
const FORBIDDEN_NAME_CHARACTERS = /[/\\]/;

/** "12.3 MB" */
export const formatMegabytes = (bytes) => `${(bytes / MEGABYTE).toFixed(1)} MB`;

/** File name without ".pdf": the proposal for the name of the book. */
export const nameFromFileName = (fileName) => (fileName.toLowerCase().endsWith(PDF_SUFFIX)
    ? fileName.slice(0, -PDF_SUFFIX.length)
    : fileName);

const isPdf = (file) => file.type === PDF_TYPE || file.name.toLowerCase().endsWith(PDF_SUFFIX);

/**
 * Reason why the upload cannot start, or null.
 * @param {{ name: string, size: number, type: string }} file
 * @param {string} name name of the book
 * @param {{ books: Array<{ name: string, sizeBytes: number, available: boolean }>, usedBytes: number, quotaBytes: number, maxFileBytes: number }} overview
 */
export function uploadProblem(file, name, overview) {
    const trimmed = name.trim();
    if (!file) return 'Zuerst ein PDF wählen.';
    if (!isPdf(file)) return `${file.name} ist kein PDF.`;
    if (file.size > overview.maxFileBytes) {
        return `${file.name} hat ${formatMegabytes(file.size)}. Erlaubt sind höchstens ${formatMegabytes(overview.maxFileBytes)} pro Buch.`;
    }
    if (!trimmed) return 'Der Name des Buchs fehlt.';
    if (trimmed.length > MAX_NAME_LENGTH) return `Der Name ist länger als ${MAX_NAME_LENGTH} Zeichen.`;
    if (FORBIDDEN_NAME_CHARACTERS.test(trimmed)) return 'Der Name darf kein / und kein \\ enthalten.';
    const replaced = overview.books.find((book) => book.available && book.name.toLowerCase() === trimmed.toLowerCase());
    const usedAfter = overview.usedBytes - (replaced?.sizeBytes ?? 0) + file.size;
    if (usedAfter > overview.quotaBytes) {
        return `Kein Platz mehr: belegt ${formatMegabytes(overview.usedBytes)} von ${formatMegabytes(overview.quotaBytes)}. Zuerst ein Buch löschen.`;
    }
    return null;
}

/** True if a book with this name exists already (the upload replaces it). */
export const replacesBook = (books, name) => books.some((book) => book.name.toLowerCase() === name.trim().toLowerCase());
