import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import { toOptions } from '@/core/usecase/text.js';

const SORT_OPTIONS = [
    { value: 'price-asc', label: 'Price Ascending' },
    { value: 'price-desc', label: 'Price Descending' },
    { value: 'alpha-asc', label: 'A–Z' },
    { value: 'alpha-desc', label: 'Z–A' },
];

export default function ItemFilterPanel({ lookups, values, onChange }) {
    const fields = [
        { name: 'sourceBook', label: 'Buch: ', options: toOptions(lookups.resources) },
        { name: 'itemType', label: 'Typ: ', options: toOptions(lookups.types) },
        { name: 'rarity', label: 'Seltenheit: ', options: toOptions(lookups.rarities) },
        { name: 'sort', label: 'Sortierung: ', emptyLabel: 'None', options: SORT_OPTIONS },
    ];

    return <FilterPanel title="Filter" className="resource-filter" fields={fields} values={values} onChange={onChange} />;
}
