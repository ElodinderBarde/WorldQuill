import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import { FILTER_FIELD_TYPE } from '@/core/ui/filter/filterFieldType.js';
import { toOptions } from '@/core/usecase/text.js';
import { ITEM_ORIGINS } from '../usecase/itemCustoms.js';

const SORT_OPTIONS = [
    { value: 'price-asc', label: 'Preis ↑' },
    { value: 'price-desc', label: 'Preis ↓' },
    { value: 'alpha-asc', label: 'A–Z' },
    { value: 'alpha-desc', label: 'Z–A' },
];

/** showHiddenToggle: only the board loads hidden items; the picker (shop, inventory) gets none. */
export default function ItemFilterPanel({ lookups, values, onChange, showHiddenToggle = false }) {
    const fields = [
        { name: 'sourceBook', label: 'Buch', options: toOptions(lookups.resources) },
        { name: 'itemType', label: 'Typ', options: toOptions(lookups.types) },
        { name: 'rarity', label: 'Seltenheit', options: toOptions(lookups.rarities), keepOrder: true },
        { name: 'origin', label: 'Herkunft', options: ITEM_ORIGINS, keepOrder: true },
        { name: 'sort', label: 'Sortierung', emptyLabel: 'Keine', options: SORT_OPTIONS, keepOrder: true },
        { name: 'showHidden', label: 'Ausgeblendete zeigen', type: FILTER_FIELD_TYPE.CHECKBOX, visible: showHiddenToggle },
    ];

    return <FilterPanel title="Filter" fields={fields} values={values} onChange={onChange} />;
}
