import { applyNamedSort, compareText, sortedBy } from '@/core/usecase/sorting.js';
import { withoutHidden } from '@/core/usecase/hiddenEntries.js';

export const EMPTY_ITEM_FILTERS = { sourceBook: '', itemType: '', rarity: '', sort: '', showHidden: false };

const ITEM_SORTS = {
    'price-asc': (left, right) => left.price - right.price,
    'price-desc': (left, right) => right.price - left.price,
    'alpha-asc': (left, right) => compareText(left.name, right.name),
    'alpha-desc': (left, right) => compareText(right.name, left.name),
};

/** Filters and sorts items. A type filter also sorts by name (existing behaviour). */
export function filterItems(items, { sourceBook, itemType, rarity, sort, showHidden }) {
    let result = withoutHidden(items, showHidden);

    if (sourceBook) result = result.filter((item) => item?.sourceBook === sourceBook);
    if (itemType) {
        result = sortedBy(
            result.filter((item) => item?.itemType === itemType),
            (left, right) => compareText(left.name, right.name)
        );
    }
    if (rarity) result = result.filter((item) => item?.rarity === rarity);

    return applyNamedSort(result, sort, ITEM_SORTS);
}
