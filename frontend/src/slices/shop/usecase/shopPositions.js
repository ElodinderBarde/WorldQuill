// Positions of shop employees: global ones (admin page) and own ones of the user. Pure functions, no React.
// A position: { id, position, global } (GET /api/shop-employees).

/** Length of the column shop_employee.position (backend: ShopPositionInteractor.MAX_NAME_LENGTH). */
export const MAX_POSITION_NAME_LENGTH = 50;

const OWN_SUFFIX = ' (eigene)';

// Like the collation of the database: case and accents do not count.
const sameName = (first, second) => first.localeCompare(second, 'de', { sensitivity: 'base' }) === 0;

const nameOf = (position) => (position?.position ?? '').trim();

const byName = (first, second) => nameOf(first).localeCompare(nameOf(second), 'de');

/** global false marks an own position; lists without this field (customer roles) stay unmarked. */
export const isOwnPosition = (position) => position?.global === false;

/** Text of a position in a select: own positions end with "(eigene)". */
export const positionLabel = (position) => nameOf(position) + (isOwnPosition(position) ? OWN_SUFFIX : '');

/** The own positions, sorted by name. */
export const ownPositions = (positions) => (positions ?? []).filter(isOwnPosition).sort(byName);

/** The list with the new or changed position, sorted by name. */
export const withPosition = (positions, changed) =>
    [...(positions ?? []).filter((position) => position.id !== changed.id), changed].sort(byName);

export const withoutPosition = (positions, id) => (positions ?? []).filter((position) => position.id !== id);

/**
 * Why the name cannot be saved, or null. Same rules as the backend: not empty, not too long, no other position that
 * the user sees with the same name (also no global one).
 *
 * @param ownId id of the renamed position; null for a new one
 */
export function positionNameProblem(name, positions, ownId = null) {
    const typed = (name ?? '').trim();
    if (!typed) return 'Der Name fehlt.';
    if (typed.length > MAX_POSITION_NAME_LENGTH) return `Der Name ist länger als ${MAX_POSITION_NAME_LENGTH} Zeichen.`;
    const twin = (positions ?? []).find((position) => position.id !== ownId && sameName(nameOf(position), typed));
    return twin ? `Die Position „${nameOf(twin)}“ gibt es schon.` : null;
}
