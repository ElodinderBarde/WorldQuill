import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import { FILTER_FIELD_TYPE } from '@/core/ui/filter/filterFieldType.js';
import { toOptions } from '@/core/usecase/text.js';
import { useNpcFilterOptions } from '../../usecase/useNpcFilterOptions.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

// "__NONE__" asks the backend for NPCs without class.
const NO_CLASS_OPTION = { value: '__NONE__', label: 'Keine Klasse' };

const YES_NO_OPTIONS = [
    { value: 'true', label: 'Ja' },
    { value: 'false', label: 'Nein' },
];

const SYMBOL_OPTIONS = [
    { value: 'a', label: '🧭 a' },
    { value: 'b', label: '🛡️ b' },
    { value: 'c', label: '⚔️ c' },
    { value: 'd', label: '📜 d' },
    { value: 'e', label: '🔮 e' },
    { value: 'f', label: '🪓 f' },
    { value: 'g', label: '🏹 g' },
    { value: 'h', label: '👑 h' },
    { value: 'i', label: '📘 i' },
    { value: 'j', label: '🗡️ j' },
];

const toSelectValue = (value) => (typeof value === 'boolean' ? String(value) : value);

export default function NpcFilterPanel({ filters, onChange, onCreateNpc }) {
    const options = useNpcFilterOptions(filters.npcClass);

    const fields = [
        { name: 'search', type: FILTER_FIELD_TYPE.TEXT, placeholder: 'Vor- oder Nachname' },
        { name: 'race', emptyLabel: 'Volk wählen', options: toOptions(options.races) },
        // "Keine Klasse" stays first, the classes follow in alphabetical order.
        { name: 'npcClass', emptyLabel: 'Klasse wählen', keepOrder: true,
            options: [NO_CLASS_OPTION, ...sortedByLabel(toOptions(options.classes), (option) => option.label)] },
        {
            name: 'subclass',
            emptyLabel: 'Subklasse wählen',
            options: toOptions(options.subclasses),
            visible: Boolean(filters.npcClass) && options.subclasses.length > 0,
        },
        { name: 'clan', emptyLabel: 'Clan wählen', options: toOptions(options.clans) },
        { name: 'clanPosition', emptyLabel: 'Clan-Position', options: toOptions(options.clanPositions), visible: Boolean(filters.clan) },
        { name: 'hasShop', emptyLabel: 'Zugeornet?', options: YES_NO_OPTIONS, keepOrder: true },
        { name: 'hasPicture', emptyLabel: 'Bild?', options: YES_NO_OPTIONS, keepOrder: true },
        { name: 'symbol', emptyLabel: 'Symbol wählen', options: SYMBOL_OPTIONS },
        {
            name: 'locationId',
            emptyLabel: 'Alle Städte',
            options: options.cities.map((city) => ({ value: city.id, label: city.city_name })),
        },
    ];

    const values = {
        ...filters,
        hasShop: toSelectValue(filters.hasShop),
        hasPicture: toSelectValue(filters.hasPicture),
    };

    return (
        <FilterPanel
            fields={fields}
            values={values}
            onChange={onChange}
            className="npc-filter"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}
        >
            <button type="button" onClick={onCreateNpc}>NPC erstellen</button>
        </FilterPanel>
    );
}
