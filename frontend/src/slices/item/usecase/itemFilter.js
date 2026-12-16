import { applyNamedSort, compareText, sortedBy } from '@/core/usecase/sorting.js';
import { withoutHidden } from '@/core/usecase/hiddenEntries.js';
import { comparePrices } from '@/core/usecase/coins.js';
import { withOrigin } from './itemCustoms.js';

export const EMPTY_ITEM_FILTERS = { sourceBook: '', itemType: '', rarity: '', origin: '', sort: '', showHidden: false };

const ITEM_SORTS = {
    'price-asc': (left, right) => comparePrices(left.priceCopper, right.priceCopper),
    'price-desc': (left, right) => comparePrices(left.priceCopper, right.priceCopper, true),
    'alpha-asc': (left, right) => compareText(left.name, right.name),
    'alpha-desc': (left, right) => compareText(right.name, left.name),
};

/** Filters and sorts items. A type filter also sorts by name (existing behaviour). */
export function filterItems(items, { sourceBook, itemType, rarity, origin, sort, showHidden }) {
    let result = withOrigin(withoutHidden(items, showHidden), origin);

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
