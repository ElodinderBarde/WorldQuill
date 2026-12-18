import { useCallback, useMemo, useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import PhoneSheet from '@/core/ui/layout/PhoneSheet.jsx';
import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import NotesEditor from '@/core/ui/notes/NotesEditor.jsx';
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
import { SHOP_GROUPS, groupedShopTypeOptions } from '../../usecase/shopTypeGroups.js';
import { SHOP_SORT_OPTIONS, sortShopEntries, withCounts } from '../../usecase/shopTable.js';
import { visibleHouseholds } from '../../usecase/householdEntries.js';
import { useHouseholds } from '../../usecase/useHouseholds.js';
import { useShopCounts } from '../../usecase/useShopCounts.js';
import { useShopRemoval } from '../../usecase/useShopRemoval.js';
import { toNpcDetailPath } from '@/slices/npc/usecase/useNpcNavigation.js';
import { shopPlaceName, toPlaceNames } from '../../adapter/shopConverter.js';
import { placeFilterOptions, toWorldNames } from '../../adapter/placeFilterOptions.js';
import ShopCreateForm from './ShopCreateForm.jsx';
import ShopTable from './ShopTable.jsx';
import '../Shops.css';

const FILTER_STORAGE_KEY = 'rq.shops.filters';

const GROUP_OPTIONS = SHOP_GROUPS.map((group) => ({ value: group.key, label: group.label }));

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

/** Selected shop: delete button above its note. */
function SelectedShop({ shop, removal }) {
    return (
        <div className="shop-selected">
            <div className="shop-selected__actions">
                <button type="button" onClick={() => removal.deleteOne(shop)} disabled={removal.busy}>Shop löschen</button>
            </div>
            <ShopNotes shop={shop} />
        </div>
    );
}

export default function ShopsPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const navigate = useNavigate();
    const { shops, reload: reloadShops } = useShops();
    const { countsById, reload: reloadCounts } = useShopCounts();
    const households = useHouseholds();
    const { worlds, places, shopTypes } = useShopLookups();
    const applyFilters = useCallback((items, values) => filterShops(items, values, places), [places]);
    const initialFilters = useFiltersKeptOnBack(FILTER_STORAGE_KEY, EMPTY_SHOP_FILTERS);
    const { filters, setFilters, filtered } = useFilter(shops, applyFilters, initialFilters);
    useKeepFilters(FILTER_STORAGE_KEY, filters);
    const { selected, select, clear } = useSelection();
    const reloadList = useCallback(() => {
        reloadShops();
        reloadCounts();
    }, [reloadShops, reloadCounts]);
    const afterRemoval = useCallback(() => {
        clear();
        reloadList();
    }, [clear, reloadList]);
    const removal = useShopRemoval(afterRemoval);
    const { clearChecks } = removal;
    // Checked shops that a new filter hides must not be deleted unseen: a filter change clears the checks.
    const chooseFilter = useCallback((name, value) => {
        setFilters((current) => withFilterChoice(current, name, value, places));
        clearChecks();
    }, [setFilters, places, clearChecks]);
    const worldNames = useMemo(() => toWorldNames(worlds), [worlds]);
    const placeNames = useMemo(() => toPlaceNames(places), [places]);
    const placeOptions = useMemo(() => placeFilterOptions(places, filters, worldNames), [places, filters, worldNames]);
    const placeName = useCallback((entry) => shopPlaceName(entry, placeNames), [placeNames]);
    const entries = useMemo(
        () => sortShopEntries(
            withCounts([...filtered, ...visibleHouseholds(households, filters, allowedLocationIds(places, filters))], countsById),
            filters.sort,
            placeName,
        ),
        [filtered, households, filters, places, countsById, placeName],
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
        { name: 'sort', label: 'Sortierung:', emptyLabel: 'Gruppe und Name', options: SHOP_SORT_OPTIONS, keepOrder: true },
    ];

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem x="0" y="0" w="6" h="2" contentStyle={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <FilterPanel fields={filterFields} values={filters} onChange={chooseFilter} />
            </GridItem>

            <GridItem x="6" y="0" w="6" h="11" contentStyle={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <ShopTable
                    entries={entries}
                    placeName={placeName}
                    selectedId={selected ? selected.id : null}
                    onSelect={select}
                    onDoubleClick={(entry) => (entry.household
                        ? entry.residents[0] && openNpc(entry.residents[0].npcId)
                        : navigate(`/shops/${entry.id}`))}
                    removal={removal}
                />
            </GridItem>

            <GridItem x="0" y="2" w="6" h="2">
                <ShopCreateForm places={places} worldNames={worldNames} shopTypes={shopTypes} onCreated={reloadList} />
            </GridItem>

            <GridItem x="0" y="4" w="6" h="7">
                <PhoneSheet open={Boolean(selected)} onClose={clear}>
                    {selected?.household && <HouseholdResidents household={selected} onOpenNpc={openNpc} />}
                    {selected && !selected.household && <SelectedShop shop={selected} removal={removal} />}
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
