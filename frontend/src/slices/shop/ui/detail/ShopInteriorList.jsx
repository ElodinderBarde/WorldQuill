import { useState } from 'react';
import { IMAGE_SUBJECT } from '@/slices/gallery/framework/api/galleryGateway.js';
import { useGalleryImages } from '@/slices/gallery/usecase/useGalleryImages.js';
import { MOVE } from '@/slices/gallery/usecase/galleryOrder.js';
import ImageUploadButton from '@/slices/gallery/ui/ImageUploadButton.jsx';
import UploadProgress from '@/slices/gallery/ui/UploadProgress.jsx';
import { DRAWN_FLOOR, DRAWN_FLOOR_ID, floorLabel } from '@/slices/world/adapter/mapFrames.js';
import { ShopInteriorMap } from '@/slices/world/ui/LocationMap.jsx';
import { useShopDetail } from '../../usecase/useShopDetail.js';
import { useShops } from '../../usecase/useShops.js';
import { useShopInterior } from '../../usecase/useShopInterior.js';

const removeQuestion = (label) => `${label} löschen? Die Markierungen und Gebiete auf diesem Stockwerk werden mitgelöscht.`;

/** One floor: name (opens the large map), order, rename, delete. */
function FloorRow({ floor, label, first, last, busy, onOpen, onMove, onRename, onRemove }) {
    // null: not renaming; else the name being typed.
    const [draftName, setDraftName] = useState(null);

    const save = async (event) => {
        event.preventDefault();
        await onRename(floor, draftName);
        setDraftName(null);
    };

    if (draftName !== null) {
        return (
            <li className="shop-interior__floor">
                <form className="shop-interior__rename" onSubmit={save}>
                    <input value={draftName} maxLength={200} autoFocus aria-label={`Neuer Name für ${label}`}
                           placeholder="Leer: Stockwerk mit Nummer" onChange={(event) => setDraftName(event.target.value)}
                           onKeyDown={(event) => { if (event.key === 'Escape') setDraftName(null); }} />
                    <button type="submit" disabled={busy}>Speichern</button>
                    <button type="button" onClick={() => setDraftName(null)}>Abbrechen</button>
                </form>
            </li>
        );
    }

    return (
        <li className="shop-interior__floor">
            <button type="button" className="shop-interior__open" onClick={() => onOpen(floor)}
                    title="Als grosse Karte öffnen">{label}</button>
            <button type="button" disabled={busy || first} onClick={() => onMove(floor, MOVE.UP)}
                    aria-label={`${label} nach oben`} title="Nach oben">▲</button>
            <button type="button" disabled={busy || last} onClick={() => onMove(floor, MOVE.DOWN)}
                    aria-label={`${label} nach unten`} title="Nach unten">▼</button>
            <button type="button" disabled={busy} onClick={() => setDraftName(floor.caption ?? '')}
                    aria-label={`${label} umbenennen`} title="Umbenennen">✎</button>
            <button type="button" disabled={busy} onClick={() => onRemove(floor, removeQuestion(label))}
                    aria-label={`${label} löschen`} title="Löschen">✕</button>
        </li>
    );
}

/** The live interior of the Map Maker (generated from the building stamp); it changes in the Map Maker only. */
function DrawnFloorRow({ interior, onOpen }) {
    return (
        <li className="shop-interior__floor">
            <button type="button" className="shop-interior__open" onClick={onOpen} title="Als grosse Karte öffnen">{DRAWN_FLOOR.caption}</button>
            {!interior.rendered && <span className="rq-hint shop-interior__pending">Interieur wird gerade fertig generiert, einen Moment bitte.</span>}
        </li>
    );
}

/**
 * Floors of the shop interior as a list. A click on a floor opens it in the large map; the order of the list is
 * the order of the floor tabs on the map.
 */
export default function ShopInteriorList({ shopId }) {
    const { shop } = useShopDetail(shopId);
    const { shops } = useShops();
    const floors = useGalleryImages(IMAGE_SUBJECT.SHOP_INTERIOR, shopId);
    const interior = useShopInterior(shopId);
    const hasDrawnFloor = interior.mapId != null;
    const [newName, setNewName] = useState('');
    // Floor shown in the large map; null: closed.
    const [openFloorId, setOpenFloorId] = useState(null);

    if (shopId == null) return null;

    const upload = async (files) => {
        await floors.upload(files, newName.trim() || undefined);
        setNewName('');
    };

    // Floors uploaded or deleted in the large map appear in the list after closing it.
    const closeMap = () => {
        setOpenFloorId(null);
        floors.reload();
    };

    const shopsHere = shops.filter((entry) => entry.locationId === shop?.locationId);

    return (
        <section className="shop-interior">
            <h3>Interieur</h3>
            <div className="shop-interior__add">
                <input value={newName} maxLength={200} onChange={(event) => setNewName(event.target.value)}
                       placeholder="Name des Stockwerks (optional)" aria-label="Name des neuen Stockwerks" />
                <ImageUploadButton label="+ Stockwerk" disabled={floors.status.busy} onFiles={upload} />
            </div>
            <UploadProgress progress={floors.progress} />
            {floors.status.error && <p className="shop-interior__error">{floors.status.error}</p>}
            {floors.images.length === 0 && !hasDrawnFloor
                ? <p className="rq-hint">Noch keine Stockwerke. Ein Bild pro Stockwerk hochladen.</p>
                : (
                    <ol className="shop-interior__floors">
                        {hasDrawnFloor && <DrawnFloorRow interior={interior} onOpen={() => setOpenFloorId(DRAWN_FLOOR_ID)} />}
                        {floors.images.map((floor, index) => (
                            <FloorRow key={floor.id} floor={floor} label={floorLabel(floor, hasDrawnFloor ? index + 1 : index)}
                                      first={index === 0} last={index === floors.images.length - 1} busy={floors.status.busy}
                                      onOpen={() => setOpenFloorId(floor.id)} onMove={floors.move} onRename={floors.rename}
                                      onRemove={floors.remove} />
                        ))}
                    </ol>
                )}
            {openFloorId != null && (
                <ShopInteriorMap shopId={Number(shopId)} shopName={shop?.name ?? ''} floorId={openFloorId}
                                 locationId={shop?.locationId ?? null} shops={shopsHere} allShops={shops} onClose={closeMap} />
            )}
        </section>
    );
}
