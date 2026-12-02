import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import { toOptions } from '@/core/usecase/text.js';

const SORT_OPTIONS = [
    { value: 'price-asc', label: 'Preis ↑' },
    { value: 'price-desc', label: 'Preis ↓' },
    { value: 'alpha-asc', label: 'A–Z' },
    { value: 'alpha-desc', label: 'Z–A' },
];

export default function ItemFilterPanel({ lookups, values, onChange }) {
    const fields = [
        { name: 'sourceBook', label: 'Buch', options: toOptions(lookups.resources) },
        { name: 'itemType', label: 'Typ', options: toOptions(lookups.types) },
        { name: 'rarity', label: 'Seltenheit', options: toOptions(lookups.rarities), keepOrder: true },
        { name: 'sort', label: 'Sortierung', emptyLabel: 'Keine', options: SORT_OPTIONS, keepOrder: true },
    ];

    return <FilterPanel title="Filter" fields={fields} values={values} onChange={onChange} />;
}
