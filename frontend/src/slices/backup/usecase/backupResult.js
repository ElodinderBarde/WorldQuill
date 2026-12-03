// Texts of the backup panel. Pure functions.

const DATE_PATTERN_LENGTH = 10;

/** File name of a download, e.g. realmquill-sicherung-2026-12-03.zip (local date). */
export function backupFileName(now = new Date()) {
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return `realmquill-sicherung-${local.toISOString().slice(0, DATE_PATTERN_LENGTH)}.zip`;
}

/** Summary of an import: number of entries and images, and the skipped rows if any. */
export function importSummary(result) {
    const rows = Object.values(result?.rowsPerTable ?? {}).reduce((sum, count) => sum + count, 0);
    const skipped = result?.skippedRows ? ` ${result.skippedRows} Einträge übersprungen (Verweis oder Bild fehlte).` : '';
    return `Import fertig: ${rows} Einträge, ${result?.images ?? 0} Bilder.${skipped}`;
}
