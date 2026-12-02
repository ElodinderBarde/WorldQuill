// Generic pure sort and compare functions. They do not change the input array.

export function compareText(left, right, locale = undefined, options = undefined) {
    return String(left ?? '').localeCompare(String(right ?? ''), locale, options);
}

export function compareByName(left, right) {
    return compareText(left.name, right.name, 'de', { sensitivity: 'base' });
}

export function sortedBy(items, compare) {
    return [...items].sort(compare);
}

/**
 * Applies a named sort from a table of compare functions.
 * An unknown or empty sort key keeps the order.
 */
export function applyNamedSort(items, sortKey, compareFunctions) {
    const compare = compareFunctions[sortKey];
    return compare ? sortedBy(items, compare) : items;
}

/** Distinct, non-null values; numbers sort numerically, text alphabetically. */
export function uniqueSorted(values) {
    return [...new Set(values || [])]
        .filter((value) => value != null)
        .sort((left, right) =>
            !isNaN(left) && !isNaN(right)
                ? Number(left) - Number(right)
                : compareText(left, right, undefined, { sensitivity: 'base' })
        );
}

/** Non-null values, sorted as text. */
export function sortedText(values) {
    return (values || [])
        .filter((value) => value != null)
        .slice()
        .sort((left, right) => compareText(left, right));
}

/** Order of the entries in a dropdown: German alphabet, numbers by value ("Stufe 2" before "Stufe 10"), case ignored. */
export function compareLabels(left, right) {
    return compareText(left, right, 'de', { numeric: true, sensitivity: 'base' });
}

/** Copy of the entries in alphabetical order of their label (see compareLabels). */
export function sortedByLabel(entries, labelOf = (entry) => entry) {
    return [...(entries ?? [])].sort((left, right) => compareLabels(labelOf(left), labelOf(right)));
}
