import { useRef } from 'react';
import { useParams } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import NotesEditor from '@/core/ui/notes/NotesEditor.jsx';
import { useGridStack, STATIC_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';
import { useUnsavedChangesWarning } from '@/core/adapter/hooks/useUnsavedChangesWarning.js';
import { SHOP_NPC_KIND, useShopDetail } from '../../usecase/useShopDetail.js';
import { useShopDetailNotes } from '../../usecase/useShopNotes.js';
import ShopItemsPanel from './ShopItemsPanel.jsx';
import ShopNpcList from './ShopNpcList.jsx';

// The detail page grid is not static (as before).
const DETAIL_GRID_OPTIONS = { ...STATIC_GRID_OPTIONS, staticGrid: false };

function ShopHeader({ shopId }) {
    const { shop } = useShopDetail(shopId);
    if (!shop) return <p>Bitte versuche es nochmals...</p>;

    return (
        <div>
            <h2>{shop.name}</h2>
            <h3>{shop?.locationName ?? 'Ort unbekannt'}</h3>
        </div>
    );
}

function ShopDetailNotes({ shopId }) {
    const notes = useShopDetailNotes(shopId);
    useUnsavedChangesWarning(notes.isDirty);

    return (
        <NotesEditor title="Notizen" value={notes.text} onChange={notes.setText} onSave={notes.save} loading={notes.loading} />
    );
}

export default function ShopDetailPage() {
    const { shopId } = useParams();
    const resolvedShopId = shopId && shopId !== 'undefined' ? shopId : null;
    const gridRef = useRef(null);
    useGridStack(gridRef, DETAIL_GRID_OPTIONS);

    return (
        <main style={{ padding: '1rem' }}>
            <div className="grid-stack" ref={gridRef}>
                <GridItem id="shopDetail" x="0" y="0" w="4" h="2">
                    <ShopHeader shopId={resolvedShopId} />
                </GridItem>
                <GridItem id="shopItems" x="4" y="0" w="6" h="9">
                    <ShopItemsPanel shopId={resolvedShopId} />
                </GridItem>
                <GridItem id="shopEmployees" x="0" y="10" w="4" h="3">
                    <ShopNpcList shopId={resolvedShopId} kind={SHOP_NPC_KIND.EMPLOYEES}
                        title="Mitarbeitende" emptyText="Keine Mitarbeitenden gefunden." />
                </GridItem>
                <GridItem id="shopCustomers" x="10" y="0" w="2" h="9">
                    <ShopNpcList shopId={resolvedShopId} kind={SHOP_NPC_KIND.CUSTOMERS}
                        title="Kund:innen" emptyText="Keine Kunden gefunden." />
                </GridItem>
                <GridItem id="ShopNotes" x="0" y="6" w="4" h="4">
                    <ShopDetailNotes shopId={resolvedShopId} />
                </GridItem>
            </div>
        </main>
    );
}
