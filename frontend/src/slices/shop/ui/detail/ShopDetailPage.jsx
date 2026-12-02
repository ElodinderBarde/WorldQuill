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
import ImageGallery from '@/slices/gallery/ui/ImageGallery.jsx';
import { IMAGE_SUBJECT } from '@/slices/gallery/framework/api/galleryGateway.js';
import '../Shops.css';

// The detail page grid is not static (as before).
const DETAIL_GRID_OPTIONS = { ...STATIC_GRID_OPTIONS, staticGrid: false };

function ShopHeader({ shopId }) {
    const { shop } = useShopDetail(shopId);
    if (!shop) return <p>Bitte versuche es nochmals...</p>;

    return (
        <div className="shop-header">
            <h2 className="rq-entity-name shop-header__name">{shop.name}</h2>
            <strong className="shop-header__location">{shop.locationName ?? 'Ort unbekannt'}</strong>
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
        <main>
            <div className="grid-stack" ref={gridRef}>
                <GridItem id="shopDetail" x="0" y="0" w="2" h="1">
                    <ShopHeader shopId={resolvedShopId} />
                </GridItem>
                <GridItem id="shopItems" x="2" y="0" w="6" h="11">
                    <ShopItemsPanel shopId={resolvedShopId} />
                </GridItem>
                <GridItem id="shopEmployees" x="0" y="3" w="2" h="3">
                    <ShopNpcList shopId={resolvedShopId} kind={SHOP_NPC_KIND.EMPLOYEES}
                        title="Mitarbeitende" emptyText="Keine Mitarbeitenden gefunden." />
                </GridItem>
                <GridItem id="shopCustomers" x="0" y="6" w="2" h="5">
                    <ShopNpcList shopId={resolvedShopId} kind={SHOP_NPC_KIND.CUSTOMERS}
                        title="Kund:innen" emptyText="Keine Kunden gefunden." />
                </GridItem>
                <GridItem id="shopInterior" x="0" y="1" w="2" h="2" contentStyle={{ padding: '0.75rem', overflowY: 'auto' }}>
                    <ImageGallery subject={IMAGE_SUBJECT.SHOP_INTERIOR} subjectId={resolvedShopId == null ? null : Number(resolvedShopId)}
                        title="Interior" emptyText="Noch keine Bilder vom Innenraum." />
                </GridItem>
                <GridItem id="ShopNotes" x="8" y="0" w="4" h="11">
                    <ShopDetailNotes shopId={resolvedShopId} />
                </GridItem>
            </div>
        </main>
    );
}
