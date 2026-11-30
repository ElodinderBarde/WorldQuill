// Filter of the reputation matrix. Pure functions, no React.

export const ROW_KIND = { ALL: 'all', CLAN: 'clan', FACTION: 'faction', RELIGION: 'religion', LEGACY: 'legacy' };

export const EMPTY_ROW_FILTER = { text: '', kind: ROW_KIND.ALL, factionId: '', onlyWithValues: false };

const RELIGION_LABEL = 'Religion';

export function rowKind(row) {
    if (row.legacy) return ROW_KIND.LEGACY;
    if (row.factionId != null) return row.kindLabel === RELIGION_LABEL ? ROW_KIND.RELIGION : ROW_KIND.FACTION;
    return ROW_KIND.CLAN;
}

const hasValues = (row) => Object.keys(row.cells).length > 0;

/**
 * Rows that pass the filter. factionId: the faction row itself and the rows of its clans.
 * clans: [{ id, factionId }] for the faction of a clan row.
 */
export function filterRows(rows, filter, clans = []) {
    const factionOfClan = new Map(clans.map((clan) => [clan.id, clan.factionId ?? null]));
    const text = filter.text.trim().toLowerCase();
    const factionId = filter.factionId === '' ? null : Number(filter.factionId);
    return rows.filter((row) => {
        if (filter.kind !== ROW_KIND.ALL && rowKind(row) !== filter.kind) return false;
        if (text && !row.label.toLowerCase().includes(text)) return false;
        if (filter.onlyWithValues && !hasValues(row)) return false;
        if (factionId != null) {
            const belongs = row.factionId === factionId || (row.clanId != null && factionOfClan.get(row.clanId) === factionId);
            if (!belongs) return false;
        }
        return true;
    });
}

export const isFiltered = (filter) => filter.text.trim() !== '' || filter.kind !== ROW_KIND.ALL
    || filter.factionId !== '' || filter.onlyWithValues;
