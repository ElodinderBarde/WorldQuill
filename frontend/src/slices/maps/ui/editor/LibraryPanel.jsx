import { useEffect, useState } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, rectSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDownUp, Brush, Pencil, Search, Upload } from 'lucide-react';

import { assetThumbnailUrl } from '../../framework/canvas/assetImages.js';
import { ALL_CATEGORIES, categoryGroupsOf, groupFilter, NO_CATEGORY, subcategoryPath } from '../../usecase/assetCategories.js';
import { buildingFlagLabel } from '../../usecase/buildingFlags.js';
import { ALL_SHOP_TYPES, INTERIOR_SHOP_TYPES, orderByShopType, shopTypeLabel } from '../../usecase/interiorSets.js';
import { ALL_STYLES } from '../../usecase/useAssetLibrary.js';
import { formatMeters, SECTIONS } from '../../usecase/mapLabels.js';
import { ASSET_DRAG_TYPE } from './canvas/MapCanvas.jsx';

/**
 * Asset library: sections, search, filter by map type. A click arms the asset (stamp, brush tip or texture),
 * dragging puts a stamp on the map. In the mode "Reihenfolge" the assets can be sorted by drag and drop.
 */
export default function LibraryPanel({ library, mapTypeLabel, armedId, onArm, onUpload, onImportBrush, onEdit, readOnly }) {
    const [sorting, setSorting] = useState(false);
    const [shopType, setShopType] = useState(ALL_SHOP_TYPES);
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
    const withShopType = library.section !== 'BRUSH' && library.section !== 'TEXTURE';
    const categoryGroups = categoryGroupsOf(library.section);
    // While sorting, the grid shows the plain library order: drag and drop works on that order.
    const shopOrder = withShopType && !sorting && shopType !== ALL_SHOP_TYPES ? orderByShopType(library.visible, shopType) : null;

    const onDragEnd = ({ active, over }) => {
        if (!over || active.id === over.id) return;
        const ids = library.visible.map((asset) => asset.id);
        library.reorder(arrayMove(ids, ids.indexOf(active.id), ids.indexOf(over.id)));
    };

    const tile = (asset) => (
        <AssetTile
            key={asset.id}
            asset={asset}
            armed={armedId === asset.id}
            sorting={sorting}
            readOnly={readOnly}
            onArm={() => onArm(asset)}
            onEdit={() => onEdit(asset)}
        />
    );

    return (
        <div className="mm-library">
            <div className="mm-library__sections" role="tablist">
                {SECTIONS.map((section) => (
                    <button
                        key={section.id}
                        type="button"
                        role="tab"
                        aria-selected={library.section === section.id}
                        className={library.section === section.id ? 'is-active' : ''}
                        onClick={() => library.setSection(section.id)}
                    >
                        {section.label}
                    </button>
                ))}
            </div>
            <label className="mm-search mm-search--small">
                <Search size={14} aria-hidden="true" />
                <input type="search" placeholder="Suchen" value={library.search} onChange={(event) => library.setSearch(event.target.value)} />
            </label>
            {categoryGroups.length > 0 && (
                <label className="mm-library__style">
                    Kategorie
                    <select value={library.category} onChange={(event) => library.setCategory(event.target.value)}>
                        <option value={ALL_CATEGORIES}>Alle</option>
                        {categoryGroups.map((entry) => (
                            <optgroup key={entry.key} label={entry.label}>
                                <option value={groupFilter(entry.key)}>{entry.label}: alle</option>
                                {entry.subcategories.map((sub) => <option key={sub.key} value={sub.key}>{sub.label}</option>)}
                            </optgroup>
                        ))}
                        <option value={NO_CATEGORY}>Ohne Kategorie</option>
                    </select>
                </label>
            )}
            {library.styles.length > 1 && (
                <label className="mm-library__style">
                    Stil
                    <select value={library.style} onChange={(event) => library.setStyle(event.target.value)}>
                        <option value={ALL_STYLES}>Alle Stile</option>
                        {library.styles.map((style) => <option key={style} value={style}>{style}</option>)}
                    </select>
                </label>
            )}
            {withShopType && (
                <label className="mm-library__style">
                    Ladentyp
                    <select value={shopType} onChange={(event) => setShopType(event.target.value)} disabled={sorting}>
                        <option value={ALL_SHOP_TYPES}>Alle</option>
                        {INTERIOR_SHOP_TYPES.map((type) => <option key={type.key} value={type.key}>{type.label}</option>)}
                    </select>
                </label>
            )}
            <div className="mm-library__filters">
                <label className="mm-check">
                    <input type="checkbox" checked={library.onlyFitting} onChange={(event) => library.setOnlyFitting(event.target.checked)} />
                    Nur passend zu «{mapTypeLabel}»
                </label>
                <button type="button" className={`mm-icon-button ${sorting ? 'is-active' : ''}`} onClick={() => setSorting(!sorting)} title="Reihenfolge ändern (ziehen)" aria-pressed={sorting}>
                    <ArrowDownUp size={16} />
                </button>
            </div>
            {sorting && <p className="mm-hint">Ziehe die Assets in die gewünschte Reihenfolge. Die Reihenfolge gilt nur für dich.</p>}

            {/* Only the assets scroll; sections, search and actions stay in view. */}
            <div className="mm-library__scroll">
                {library.visible.length === 0 && <p className="mm-muted mm-library__empty">Keine Assets in diesem Bereich.</p>}

                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                    <SortableContext items={library.visible.map((asset) => asset.id)} strategy={rectSortingStrategy}>
                        <ul className="mm-asset-grid">
                            {shopOrder ? (
                                <>
                                    <li className="mm-asset-grid__divider">Passend für {shopTypeLabel(shopType)} ({shopOrder.matching.length})</li>
                                    {shopOrder.matching.map(tile)}
                                    {shopOrder.rest.length > 0 && <li className="mm-asset-grid__divider">Weitere Assets</li>}
                                    {shopOrder.rest.map(tile)}
                                </>
                            ) : library.visible.map(tile)}
                        </ul>
                    </SortableContext>
                </DndContext>
            </div>

            {/* The library belongs to the user, not to the map: also a live (read-only) map offers upload and import. */}
            <div className="mm-library__actions">
                <button type="button" className="mm-button" onClick={onUpload}><Upload size={16} aria-hidden="true" /> Asset hochladen</button>
                {library.section === 'BRUSH' && (
                    <button type="button" className="mm-button" onClick={onImportBrush}><Brush size={16} aria-hidden="true" /> Pinsel importieren</button>
                )}
            </div>
        </div>
    );
}

function AssetTile({ asset, armed, sorting, readOnly, onArm, onEdit }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: asset.id, disabled: !sorting });
    const [thumbnail, setThumbnail] = useState(null);

    useEffect(() => {
        let active = true;
        assetThumbnailUrl(asset).then((url) => active && setThumbnail(url)).catch(() => active && setThumbnail(null));
        return () => {
            active = false;
        };
    }, [asset]);

    const title = [
        asset.name,
        subcategoryPath(asset.subcategory) ? `Kategorie: ${subcategoryPath(asset.subcategory)}` : null,
        asset.buildingFlag ? `Gebäudetyp: ${buildingFlagLabel(asset.buildingFlag)}` : null,
        asset.section === 'BRUSH' ? null : `Grösse ${formatMeters(asset.sizeMinMeters)} bis ${formatMeters(asset.sizeMaxMeters)}`,
        `Stil: ${asset.style}`,
        sorting ? null : (asset.section === 'BRUSH' || asset.section === 'TEXTURE' ? 'Klick: auswählen' : 'Klick: zum Setzen wählen, oder auf die Karte ziehen'),
    ].filter(Boolean).join('\n');

    return (
        <li
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
            className={`mm-asset ${armed ? 'is-armed' : ''} ${sorting ? 'is-sorting' : ''}`}
            {...(sorting ? { ...attributes, ...listeners } : {})}
        >
            <button
                type="button"
                className="mm-asset__button"
                title={title}
                onClick={sorting ? undefined : onArm}
                draggable={!sorting && !readOnly && asset.section !== 'BRUSH' && asset.section !== 'TEXTURE'}
                onDragStart={(event) => {
                    event.dataTransfer.setData(ASSET_DRAG_TYPE, String(asset.id));
                    event.dataTransfer.effectAllowed = 'copy';
                }}
            >
                <span className={`mm-asset__picture ${asset.section === 'BRUSH' ? 'mm-asset__picture--brush' : ''}`}>
                    {thumbnail ? <img src={thumbnail} alt="" draggable={false} /> : <span className="mm-asset__loading" />}
                </span>
                <span className="mm-asset__name">{asset.name}</span>
            </button>
            {asset.own && !sorting && (
                <button type="button" className="mm-asset__edit" onClick={onEdit} title="Bearbeiten oder umbenennen" aria-label={`${asset.name} bearbeiten`}>
                    <Pencil size={12} />
                </button>
            )}
        </li>
    );
}
