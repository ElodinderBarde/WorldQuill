import { useCallback, useMemo, useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import PhoneSheet from '@/core/ui/layout/PhoneSheet.jsx';
import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import NotesEditor from '@/core/ui/notes/NotesEditor.jsx';
import SelectList from '@/core/ui/select-list/SelectList.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useFiltersKeptOnBack, useKeepFilters } from '@/core/adapter/hooks/useFiltersKeptOnBack.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { useNavigate } from 'react-router-dom';
import { useShops } from '../../usecase/useShops.js';
import { useShopLookups } from '../../usecase/useShopLookups.js';
import { useShopBoardNotes } from '../../usecase/useShopNotes.js';
import { EMPTY_SHOP_FILTERS, filterShops } from '../../usecase/shopFilter.js';
import { allowedLocationIds, withFilterChoice } from '../../usecase/placeFilter.js';
import { SHOP_GROUPS, groupedShopTypeOptions, shopGroupOf } from '../../usecase/shopTypeGroups.js';
import { visibleHouseholds } from '../../usecase/householdEntries.js';
import { useHouseholds } from '../../usecase/useHouseholds.js';
import { toNpcDetailPath } from '@/slices/npc/usecase/useNpcNavigation.js';
import { shopPlaceName, toPlaceNames } from '../../adapter/shopConverter.js';
import { placeFilterOptions, toWorldNames } from '../../adapter/placeFilterOptions.js';
import ShopCreateForm from './ShopCreateForm.jsx';
import '../Shops.css';

const FILTER_STORAGE_KEY = 'rq.shops.filters';

function ShopLabel({ shop, placeNames }) {
    const placeName = shopPlaceName(shop, placeNames);
    return (
        <>
            <strong>{shop.name}</strong>
            {shop.shopTypeName && ` (${shop.shopTypeName})`}
            {placeName && ` - ${placeName}`}
        </>
    );
}

const GROUP_OPTIONS = SHOP_GROUPS.map((group) => ({ value: group.key, label: group.label }));
const GROUP_ORDER = new Map(SHOP_GROUPS.map((group, index) => [group.key, index]));

/** Shops and dwellings in the order of the shop groups, alphabetical inside a group. */
const byGroupAndName = (left, right) => (GROUP_ORDER.get(shopGroupOf(left.shopTypeName)) - GROUP_ORDER.get(shopGroupOf(right.shopTypeName)))
    || String(left.name).localeCompare(String(right.name), 'de');

/** Residents of a selected dwelling; a double click opens the NPC. */
function HouseholdResidents({ household, onOpenNpc }) {
    return (
        <div className="household-residents">
            <h3>{household.name}</h3>
            {household.residents.length === 0 ? <p>Keine Bewohner.</p> : (
                <ul>
                    {household.residents.map((resident) => (
                        <li key={resident.npcId}>
                            <button type="button" className="text-primary underline" onClick={() => onOpenNpc(resident.npcId)}>
                                {resident.name || `NPC ${resident.npcId}`}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function ShopNotes({ shop }) {
    const notes = useShopBoardNotes(shop);
    return (
        <NotesEditor title={`Notizen zu: ${shop?.name ?? 'Unbekannt'}`} value={notes.text} onChange={notes.setText} onSave={notes.save} />
    );
}

export default function ShopsPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const navigate = useNavigate();
    const { shops, reload: reloadShops } = useShops();
    const households = useHouseholds();
    const { worlds, places, shopTypes } = useShopLookups();
    const applyFilters = useCallback((items, values) => filterShops(items, values, places), [places]);
    const initialFilters = useFiltersKeptOnBack(FILTER_STORAGE_KEY, EMPTY_SHOP_FILTERS);
    const { filters, setFilters, filtered } = useFilter(shops, applyFilters, initialFilters);
    useKeepFilters(FILTER_STORAGE_KEY, filters);
    const chooseFilter = useCallback(
        (name, value) => setFilters((current) => withFilterChoice(current, name, value, places)),
        [setFilters, places],
    );
    const { selected, select, clear } = useSelection();
    const worldNames = useMemo(() => toWorldNames(worlds), [worlds]);
    const placeNames = useMemo(() => toPlaceNames(places), [places]);
    const placeOptions = useMemo(() => placeFilterOptions(places, filters, worldNames), [places, filters, worldNames]);
    const entries = useMemo(
        () => [...filtered, ...visibleHouseholds(households, filters, allowedLocationIds(places, filters))].sort(byGroupAndName),
        [filtered, households, filters, places],
    );
    const openNpc = (npcId) => navigate(toNpcDetailPath(npcId));

    // The place options come in a meaningful order ("Ohne ..." last, kinds by size); keepOrder keeps it.
    const filterFields = [
        { name: 'worldId', label: 'Welt:', emptyLabel: 'Alle Welten', options: placeOptions.worldId, keepOrder: true },
        { name: 'factionName', label: 'Fraktion:', emptyLabel: 'Alle Fraktionen', options: placeOptions.factionName, keepOrder: true },
        { name: 'kind', label: 'Art:', emptyLabel: 'Alle Arten', options: placeOptions.kind, keepOrder: true },
        { name: 'placeId', label: 'Ortschaft:', emptyLabel: 'Alle Ortschaften', options: placeOptions.placeId, keepOrder: true },
        { name: 'groupId', label: 'Gruppe:', emptyLabel: 'Alle Gruppen', options: GROUP_OPTIONS, keepOrder: true },
        { name: 'typeId', label: 'Shoptyp:', emptyLabel: 'Alle Typen', options: groupedShopTypeOptions(shopTypes), keepOrder: true },
    ];

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem x="0" y="0" w="6" h="2" contentStyle={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <FilterPanel fields={filterFields} values={filters} onChange={chooseFilter} />
            </GridItem>

            <GridItem x="6" y="0" w="6" h="11" contentStyle={{ flexDirection: 'column', alignItems: 'flex-start', overflowY: 'auto' }}>
                <SelectList
                    items={entries}
                    activeId={selected ? selected.id : null}
                    onSelect={select}
                    onDoubleClick={(entry) => (entry.household
                        ? entry.residents[0] && openNpc(entry.residents[0].npcId)
                        : navigate(`/shops/${entry.id}`))}
                    getId={(shop) => shop.id}
                    getLabel={(shop) => <ShopLabel shop={shop} placeNames={placeNames} />}
                />
            </GridItem>

            <GridItem x="0" y="2" w="6" h="2">
                <ShopCreateForm places={places} worldNames={worldNames} shopTypes={shopTypes} onCreated={reloadShops} />
            </GridItem>

            <GridItem x="0" y="4" w="6" h="7">
                <PhoneSheet open={Boolean(selected)} onClose={clear}>
                    {selected?.household && <HouseholdResidents household={selected} onOpenNpc={openNpc} />}
                    {selected && !selected.household && <ShopNotes shop={selected} />}
                </PhoneSheet>
                {!selected && (
                    <div style={{ padding: '1rem', fontSize: '1.1rem', textAlign: 'center', width: '100%', color: 'var(--rq-text-muted-color)' }}>
                        Wähle einen Shop, um Notizen zu bearbeiten.
                    </div>
                )}
            </GridItem>
        </div>
    );
}
