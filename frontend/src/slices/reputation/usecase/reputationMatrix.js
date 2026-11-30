// Matrix of the reputation page: rows = parties (clans, factions of the World view, plus old rows with
// faction text or location),
// columns = the whole party and every player character. Pure functions, no React.

export const PARTY_COLUMN = { key: 'party', playerCharacterId: null, label: 'Gruppe' };

const clanRowKey = (clanId) => `clan-${clanId}`;
const factionRowKey = (factionId) => `faction-${factionId}`;

const FACTION_KIND_LABELS = { POLITICAL: 'Fraktion', RELIGIOUS: 'Religion' };

/** Old rows (faction text or bound to a location) are separate rows; they cannot be created from the page. */
function rowKeyOf(standing) {
    if (standing.factionId != null) return factionRowKey(standing.factionId);
    if (standing.clanId != null && !standing.locationName) return clanRowKey(standing.clanId);
    return `legacy-${standing.clanId ?? ''}-${standing.partyName ?? ''}-${standing.locationName ?? ''}`;
}

const columnKeyOf = (playerCharacterId) => (playerCharacterId == null ? PARTY_COLUMN.key : `pc-${playerCharacterId}`);

export function buildColumns(characters) {
    return [
        PARTY_COLUMN,
        ...characters.map((character) => ({
            key: columnKeyOf(character.id),
            playerCharacterId: character.id,
            label: character.characterName,
        })),
    ];
}

/**
 * @returns {Array<{ key, clanId, factionId, label, cells: Object<columnKey, standing> }>}
 *          clans by name, then factions (political and religious) by name, then old rows
 */
export function buildRows(clans, standings, factions = []) {
    const byLabel = ([, left], [, right]) => left.label.localeCompare(right.label);
    const clanRows = clans
        .map((clan) => [clanRowKey(clan.id), { key: clanRowKey(clan.id), clanId: clan.id, label: clan.clan, cells: {} }])
        .sort(byLabel);
    const factionRows = factions
        .map((faction) => [factionRowKey(faction.id), {
            key: factionRowKey(faction.id), factionId: faction.id, label: faction.name,
            kindLabel: FACTION_KIND_LABELS[faction.kind] ?? 'Fraktion', cells: {},
        }])
        .sort(byLabel);
    const rows = new Map([...clanRows, ...factionRows]);
    // Old data can hold several standings for one cell. Like the backend (findStanding), the one with the
    // lowest id belongs to the clan row; every further one gets its own row.
    [...standings].sort((left, right) => left.id - right.id).forEach((standing) => {
        const columnKey = columnKeyOf(standing.playerCharacterId);
        const preferredKey = rowKeyOf(standing);
        const taken = rows.get(preferredKey)?.cells[columnKey];
        const key = taken ? `duplicate-${standing.id}` : preferredKey;
        if (!rows.has(key)) {
            const place = standing.locationName ? ` (${standing.locationName})` : '';
            const duplicate = taken ? ' (weiterer Eintrag)' : '';
            rows.set(key, {
                key, clanId: standing.clanId, label: `${standing.partyName ?? 'Unbekannt'}${place}${duplicate}`, cells: {}, legacy: true,
            });
        }
        rows.get(key).cells[columnKey] = standing;
    });
    return [...rows.values()];
}

/** Cell of the selection: { rowKey, columnKey, clanId, playerCharacterId, standing }. */
export function toSelection(row, column) {
    return {
        rowKey: row.key,
        columnKey: column.key,
        clanId: row.clanId,
        factionId: row.factionId ?? null,
        playerCharacterId: column.playerCharacterId,
        standing: row.cells[column.key] ?? null,
        rowLabel: row.label,
        columnLabel: column.label,
        // Old rows without clan exist only as stored standings.
        changeable: Boolean(row.cells[column.key]) || (!row.legacy && (row.clanId != null || row.factionId != null)),
        // Spread works over the relations between clans; factions have none.
        spreadable: row.factionId == null,
    };
}

/** Request body of a change for the selected cell. */
export function toChangeRequest(selection, change, reason, spread) {
    return {
        reputationId: selection.standing?.id ?? null,
        clanId: selection.standing || selection.factionId != null ? null : selection.clanId,
        factionId: selection.standing ? null : selection.factionId ?? null,
        playerCharacterId: selection.playerCharacterId,
        change,
        reason: reason?.trim() || null,
        spread: spread && selection.spreadable !== false,
    };
}
