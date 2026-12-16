// Texts of the backup panel. Pure functions.

const DATE_PATTERN_LENGTH = 10;

/** File name of a download, e.g. realmquill-sicherung-2026-12-03.zip (local date). */
export function backupFileName(now = new Date()) {
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return `realmquill-sicherung-${local.toISOString().slice(0, DATE_PATTERN_LENGTH)}.zip`;
}

/** All parts of the file, chosen at the start. */
export const allParts = (preview) => (preview?.parts ?? []).map((part) => part.part);

/** Labels of the parts that a chosen part points to but that are not chosen (their references stay empty). */
export function missingUsedParts(preview, chosen) {
    const labelOf = new Map((preview?.parts ?? []).map((part) => [part.part, part.label]));
    return (preview?.parts ?? [])
        .filter((part) => chosen.includes(part.part))
        .flatMap((part) => part.uses.filter((used) => labelOf.has(used) && !chosen.includes(used)))
        .filter((used, index, all) => all.indexOf(used) === index)
        .map((used) => labelOf.get(used));
}

/** Hints before the import: worlds of the account, worlds with the same name, entries that the import overwrites. */
export function previewHints(preview) {
    if (!preview) return [];
    const hints = [];
    if (preview.existingWorlds > 0) {
        hints.push(`Die Daten kommen zu deinen ${preview.existingWorlds} vorhandenen Welten dazu.`);
    }
    if (preview.sameNameWorlds?.length > 0) {
        hints.push(`Diese Welten gibt es schon mit gleichem Namen und entstehen ein zweites Mal: ${preview.sameNameWorlds.join(', ')}.`);
    }
    hints.push('Notizen mit gleichem Titel im gleichen Ordner, Kategorien, Ebenen und Einstellungen werden überschrieben.');
    return hints;
}

/** Summary of an import: number of entries and images, and the skipped rows if any. */
export function importSummary(result) {
    const rows = Object.values(result?.rowsPerTable ?? {}).reduce((sum, count) => sum + count, 0);
    const skipped = result?.skippedRows ? ` ${result.skippedRows} Einträge übersprungen (Verweis oder Bild fehlte).` : '';
    return `Import fertig: ${rows} Einträge, ${result?.images ?? 0} Bilder.${skipped}`;
}
