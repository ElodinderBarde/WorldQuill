import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import { FILTER_FIELD_TYPE } from '@/core/ui/filter/filterFieldType.js';
import { toOptions } from '@/core/usecase/text.js';
import { useNpcFilterOptions } from '../../usecase/useNpcFilterOptions.js';
import { NPC_SORT_OPTIONS } from '../../usecase/npcFilterRules.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { NPC_SYMBOLS, symbolOptions } from '../../usecase/npcSymbols.js';
import { toGroupedLocationOptions } from '@/slices/world/adapter/locationConverter.js';

// "__NONE__" asks the backend for NPCs without class.
const NO_CLASS_OPTION = { value: '__NONE__', label: 'Keine Klasse' };

const SYMBOL_OPTIONS = symbolOptions(NPC_SYMBOLS.map((symbol) => symbol.key));

const YES_NO_OPTIONS = [
    { value: 'true', label: 'Ja' },
    { value: 'false', label: 'Nein' },
];


// fromGenerator: true = only NPCs of the generators; false = only own NPCs (hides the generated ones).
const ORIGIN_OPTIONS = [
    { value: 'false', label: 'Nur eigene' },
    { value: 'true', label: 'Nur generierte' },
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
        { name: 'hasShop', emptyLabel: 'Zugeordnet?', options: YES_NO_OPTIONS, keepOrder: true },
        { name: 'hasPicture', emptyLabel: 'Bild?', options: YES_NO_OPTIONS, keepOrder: true },
        { name: 'symbol', emptyLabel: 'Symbol wählen', options: SYMBOL_OPTIONS },
        { name: 'fromGenerator', emptyLabel: 'Eigene und generierte', options: ORIGIN_OPTIONS, keepOrder: true },
        { name: 'hasFamily', emptyLabel: 'Familie?', options: YES_NO_OPTIONS, keepOrder: true },
        { name: 'sort', emptyLabel: 'Älteste zuerst', options: NPC_SORT_OPTIONS, keepOrder: true },
        {
            name: 'locationId',
            emptyLabel: 'Alle Ortschaften',
            options: toGroupedLocationOptions(options.locations),
            keepOrder: true,
        },
    ];

    const values = {
        ...filters,
        hasShop: toSelectValue(filters.hasShop),
        hasPicture: toSelectValue(filters.hasPicture),
        fromGenerator: toSelectValue(filters.fromGenerator),
        hasFamily: toSelectValue(filters.hasFamily),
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
