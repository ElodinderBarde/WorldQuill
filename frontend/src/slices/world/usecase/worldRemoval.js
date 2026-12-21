// Question before the delete of a world. Pure functions: the hook asks and deletes.

const COUNTS = [
    ['places', 'Orte'],
    ['factions', 'Fraktionen'],
    ['clans', 'Clans'],
    ['npcs', 'NPCs'],
    ['shops', 'Shops'],
    ['quests', 'Quests'],
    ['markers', 'Kartenmarkierungen'],
];

/** "12 Orte, 340 NPCs": only the kinds with entries; null when the world is empty. */
export function removedEntriesText(preview) {
    const parts = COUNTS.filter(([key]) => preview[key] > 0).map(([key, label]) => `${preview[key]} ${label}`);
    return parts.length > 0 ? parts.join(', ') : null;
}

/** Text of the confirmation dialog: what goes, what stays, and the request to type the name. */
export function worldRemovalQuestion(preview) {
    const entries = removedEntriesText(preview);
    return [
        `Welt "${preview.worldName}" endgültig löschen?`,
        '',
        entries ? `Gelöscht werden: ${entries}.` : 'Die Welt hat noch keine Einträge.',
        'Dazu gehen die Notizen dieser Einträge, die Bilder, die Karten des Map Makers und das Spiel-Log der Welt.',
        'Es bleiben: dein Konto, deine eigenen Notizen, Spielercharaktere und Gruppen.',
        'Tipp: Lege vorher unter Einstellungen > Sicherung eine Sicherung an.',
        '',
        'Gib zur Bestätigung den Namen der Welt ein:',
    ].join('\n');
}

/** The typed name confirms the delete; spaces at the ends do not count. */
export const confirmsRemoval = (typedName, worldName) => typedName != null && typedName.trim() === worldName.trim();
