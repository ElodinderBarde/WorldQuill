import { useCallback, useMemo, useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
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
import { withFilterChoice } from '../../usecase/placeFilter.js';
import { shopPlaceName, toPlaceNames, toShopTypeOptions } from '../../adapter/shopConverter.js';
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
    const { worlds, places, shopTypes } = useShopLookups();
    const applyFilters = useCallback((items, values) => filterShops(items, values, places), [places]);
    const initialFilters = useFiltersKeptOnBack(FILTER_STORAGE_KEY, EMPTY_SHOP_FILTERS);
    const { filters, setFilters, filtered } = useFilter(shops, applyFilters, initialFilters);
    useKeepFilters(FILTER_STORAGE_KEY, filters);
    const chooseFilter = useCallback(
        (name, value) => setFilters((current) => withFilterChoice(current, name, value, places)),
        [setFilters, places],
    );
    const { selected, select } = useSelection();
    const worldNames = useMemo(() => toWorldNames(worlds), [worlds]);
    const placeNames = useMemo(() => toPlaceNames(places), [places]);
    const placeOptions = useMemo(() => placeFilterOptions(places, filters, worldNames), [places, filters, worldNames]);

    // The place options come in a meaningful order ("Ohne ..." last, kinds by size); keepOrder keeps it.
    const filterFields = [
        { name: 'worldId', label: 'Welt:', emptyLabel: 'Alle Welten', options: placeOptions.worldId, keepOrder: true },
        { name: 'factionName', label: 'Fraktion:', emptyLabel: 'Alle Fraktionen', options: placeOptions.factionName, keepOrder: true },
        { name: 'kind', label: 'Art:', emptyLabel: 'Alle Arten', options: placeOptions.kind, keepOrder: true },
        { name: 'placeId', label: 'Ortschaft:', emptyLabel: 'Alle Ortschaften', options: placeOptions.placeId, keepOrder: true },
        { name: 'typeId', label: 'Shoptyp:', emptyLabel: 'Alle Typen', options: toShopTypeOptions(shopTypes) },
    ];

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem x="0" y="0" w="6" h="2" contentStyle={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <FilterPanel fields={filterFields} values={filters} onChange={chooseFilter} />
            </GridItem>

            <GridItem x="6" y="0" w="6" h="11" contentStyle={{ flexDirection: 'column', alignItems: 'flex-start', overflowY: 'auto' }}>
                <SelectList
                    items={filtered}
                    activeId={selected ? selected.id : null}
                    onSelect={select}
                    onDoubleClick={(shop) => navigate(`/shops/${shop.id}`)}
                    getId={(shop) => shop.id}
                    getLabel={(shop) => <ShopLabel shop={shop} placeNames={placeNames} />}
                />
            </GridItem>

            <GridItem x="0" y="2" w="6" h="2">
                <ShopCreateForm places={places} worldNames={worldNames} shopTypes={shopTypes} onCreated={reloadShops} />
            </GridItem>

            <GridItem x="0" y="4" w="6" h="7">
                {selected ? (
                    <ShopNotes shop={selected} />
                ) : (
                    <div style={{ padding: '1rem', fontSize: '1.1rem', textAlign: 'center', width: '100%', color: 'var(--rq-text-muted-color)' }}>
                        Wähle einen Shop, um Notizen zu bearbeiten.
                    </div>
                )}
            </GridItem>
        </div>
    );
}
