import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import NotesEditor from '@/core/ui/notes/NotesEditor.jsx';
import SelectList from '@/core/ui/select-list/SelectList.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useFilter } from '@/core/adapter/hooks/useFilter.js';
import { useSelection } from '@/core/adapter/hooks/useSelection.js';
import { useNavigate } from 'react-router-dom';
import { useShops } from '../../usecase/useShops.js';
import { useShopLookups } from '../../usecase/useShopLookups.js';
import { useShopBoardNotes } from '../../usecase/useShopNotes.js';
import { EMPTY_SHOP_FILTERS, filterShops } from '../../usecase/shopFilter.js';
import { toCityOptions, toShopTypeOptions } from '../../adapter/shopConverter.js';
import ShopCreateForm from './ShopCreateForm.jsx';
import '../Shops.css';

function ShopLabel({ shop }) {
    return (
        <>
            <strong>{shop.name}</strong>
            {shop.shopTypeName && ` (${shop.shopTypeName})`}
            {shop.cityName && ` - ${shop.cityName}`}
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
    const { shops } = useShops();
    const { cities, shopTypes } = useShopLookups();
    const { filters, setFilter, filtered } = useFilter(shops, filterShops, EMPTY_SHOP_FILTERS);
    const { selected, select } = useSelection();

    const filterFields = [
        { name: 'cityId', label: 'Stadt:', emptyLabel: 'Alle Städte', options: toCityOptions(cities) },
        { name: 'typeId', label: 'Shoptyp:', emptyLabel: 'Alle Typen', options: toShopTypeOptions(shopTypes) },
    ];

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem x="0" y="0" w="6" h="1" contentStyle={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <FilterPanel fields={filterFields} values={filters} onChange={setFilter} className="shop-filter" />
            </GridItem>

            <GridItem x="6" y="0" w="6" h="11" contentStyle={{ flexDirection: 'column', alignItems: 'flex-start', overflowY: 'auto' }}>
                <SelectList
                    items={filtered}
                    activeId={selected ? selected.id : null}
                    onSelect={select}
                    onDoubleClick={(shop) => navigate(`/shops/${shop.id}`)}
                    getId={(shop) => shop.id}
                    getLabel={(shop) => <ShopLabel shop={shop} />}
                />
            </GridItem>

            <GridItem x="0" y="1" w="6" h="2">
                <ShopCreateForm cities={cities} shopTypes={shopTypes} />
            </GridItem>

            <GridItem x="0" y="3" w="6" h="8">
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
