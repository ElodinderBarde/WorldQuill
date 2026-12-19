// Search text of the monster board: finds monsters whose name or keywords contain every word of the search,
// without regard to capitals and accents ("drache rot" finds "Roter Drache", "eule" finds "Eulenbär"). Pure functions.

const normalized = (text) => String(text ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** True when the monster fits the search; an empty search fits every monster. */
export function matchesMonsterSearch(monster, search) {
    const words = normalized(search).split(/\s+/).filter(Boolean);
    if (words.length === 0) return true;
    const haystack = normalized(`${monster.name ?? ''} ${monster.keyword ?? ''}`);
    return words.every((word) => haystack.includes(word));
}
