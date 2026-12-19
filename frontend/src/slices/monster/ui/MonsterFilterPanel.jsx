import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import { FILTER_FIELD_TYPE } from '@/core/ui/filter/filterFieldType.js';
import { uniqueSorted } from '@/core/usecase/sorting.js';
import { toOptions } from '@/core/usecase/text.js';

const SORT_OPTIONS = [
    { value: 'alpha-asc', label: 'A–Z' },
    { value: 'alpha-desc', label: 'Z–A' },
    { value: 'hg-asc', label: 'HG ↑' },
    { value: 'hg-desc', label: 'HG ↓' },
    { value: 'favoriten', label: 'Favoriten zuerst' },
    { value: 'shiftable', label: 'Shiftable zuerst' },
];

export default function MonsterFilterPanel({ lookups, values, onChange }) {
    const fields = [
        { name: 'search', label: 'Suche', type: FILTER_FIELD_TYPE.TEXT, placeholder: 'Name oder Schlagwort' },
        { name: 'source_book', label: 'Buch', options: toOptions(uniqueSorted(lookups.books)) },
        { name: 'challenge_rating', label: 'Herausforderungsgrad', options: toOptions(uniqueSorted(lookups.challengeRatings)), keepOrder: true },
        { name: 'keyword', label: 'Schlagwort', options: toOptions(uniqueSorted(lookups.keywords)) },
        { name: 'sort', label: 'Sortierung', emptyLabel: 'Keine', options: SORT_OPTIONS, keepOrder: true },
        { name: 'showHidden', label: 'Ausgeblendete zeigen', type: FILTER_FIELD_TYPE.CHECKBOX },
    ];

    return <FilterPanel title="Filter" fields={fields} values={values} onChange={onChange} />;
}
