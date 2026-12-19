import { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, Download, FilePlus2, Map as MapIcon, PencilRuler, ScrollText, Search, Trash2 } from 'lucide-react';

import { matchesSearch, splitGenerated } from '../../adapter/mapConverter.js';
import { useMapList } from '../../usecase/useMapList.js';
import { getMap, publishMap } from '../../framework/api/mapGateway.js';
import { interiorPublishText, publishInteriors } from '../../usecase/interiorPublishing.js';
import { interiorRenders } from '../../usecase/interiorRenderQueue.js';
import { useMapPreviewUrl } from '../../usecase/useMapPreviewUrl.js';
import { useVttExport } from '../../usecase/vtt/useVttExport.js';
import { ConfirmDialog, Message } from '../common/Controls.jsx';
import '../MapMaker.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack, VIEWPORT_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';

// Like the other boards: entries on the left, map list on the right; each panel scrolls inside.
const PANEL_CONTENT = 'mm-grid-panel';

const VIEW = { LIVE: 'live', DRAFTS: 'drafts' };

/**
 * Start page of the Map Maker ("Karten"): the existing maps, with the two entries "Neue Karte" and
 * "Entwürfe anpassen". The view lives in the URL (?ansicht=entwuerfe), so the back button returns to it.
 */
export default function MapsPage() {
    const navigate = useNavigate();
    const gridRef = useRef(null);
    useGridStack(gridRef, VIEWPORT_GRID_OPTIONS);
    const [params, setParams] = useSearchParams();
    const view = params.get('ansicht') === 'entwuerfe' ? VIEW.DRAFTS : VIEW.LIVE;
    const { live, drafts, loading, error, reload, editMap, duplicate, remove } = useMapList();
    // Publishing the interiors of one group: { sourceMapId, done, total } or null.
    const [publishing, setPublishing] = useState(null);
    const [notice, setNotice] = useState(null);
    const [search, setSearch] = useState('');
    const [toDelete, setToDelete] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [busy, setBusy] = useState(false);

    const cards = useMemo(
        () => (view === VIEW.DRAFTS ? drafts : live).filter((card) => matchesSearch(card, search)),
        [view, drafts, live, search],
    );
    // Generated interiors would hide the own maps: they stand below, folded per town map.
    const { own, generated } = useMemo(() => splitGenerated(cards, [...live, ...drafts]), [cards, live, drafts]);

    const showView = (next) => setParams(next === VIEW.DRAFTS ? { ansicht: 'entwuerfe' } : {});

    const act = async (action) => {
        setBusy(true);
        setActionError(null);
        try {
            await action();
        } catch (err) {
            setActionError(err.message);
        } finally {
            setBusy(false);
        }
    };

    // The drafts of the group go live one after the other; their pictures come from the render queue.
    const publishGroup = (group) => act(async () => {
        setNotice(null);
        setPublishing({ sourceMapId: group.sourceMapId, done: 0, total: group.cards.length });
        try {
            const result = await publishInteriors(group.cards, { getMap, publishMap },
                (done, total) => setPublishing({ sourceMapId: group.sourceMapId, done, total }));
            interiorRenders.enqueue(result.liveIds);
            setNotice({ text: interiorPublishText(result), failed: result.failures.length > 0 });
            await reload();
        } finally {
            setPublishing(null);
        }
    });

    const vttExport = useVttExport();
    const open = (card) => navigate(`/maps/${card.id}`);
    const edit = (card) => act(async () => navigate(`/maps/${await editMap(card.id)}`));
    const copy = (card) => act(async () => navigate(`/maps/${await duplicate(card.id)}`));
    const renderCard = (card) => (
        <MapCard
            key={card.id}
            card={card}
            busy={busy}
            onOpen={() => open(card)}
            onEdit={() => edit(card)}
            onCopy={() => copy(card)}
            onDelete={() => setToDelete(card)}
            onExport={() => vttExport.download(card.id)}
            exporting={vttExport.busyId === card.id}
        />
    );

    return (
        <div className="mm-layout mm-maps-grid">
            <div className="grid-stack" ref={gridRef}>
                <GridItem id="mapsEntries" title="Einstieg" x="0" y="0" w="2" h="13" contentClassName={PANEL_CONTENT}>
                    <header className="mm-panel mm-page__header">
                        <div className="mm-page__heading">
                            <div>
                                <h1 className="mm-page__title">Karten</h1>
                                <p className="mm-page__lead">Eigene Karten zeichnen: Dörfer, Städte, Battlemaps, Interieurs und Höhlen.</p>
                            </div>
                        </div>

                        <div className="mm-entry-actions">
                            <button type="button" className="mm-entry" onClick={() => navigate('/maps/new')}>
                                <FilePlus2 size={28} aria-hidden="true" />
                                <span className="mm-entry__title">Neue Karte</span>
                                <span className="mm-entry__text">Ein Assistent fragt Kartentyp, Ort, Grösse, Raster und Untergrund. Danach öffnet sich der Editor.</span>
                            </button>
                            <button
                                type="button"
                                className={`mm-entry ${view === VIEW.DRAFTS ? 'is-active' : ''}`}
                                onClick={() => showView(view === VIEW.DRAFTS ? VIEW.LIVE : VIEW.DRAFTS)}
                            >
                                <PencilRuler size={28} aria-hidden="true" />
                                <span className="mm-entry__title">Entwürfe anpassen {drafts.length > 0 && <span className="mm-badge">{drafts.length}</span>}</span>
                                <span className="mm-entry__text">Angefangene Karten und Änderungen an live Karten. Ein Entwurf speichert automatisch.</span>
                            </button>
                            <button type="button" className="mm-entry" onClick={() => navigate('/maps/regeln')}>
                                <ScrollText size={28} aria-hidden="true" />
                                <span className="mm-entry__title">Siedlungsregeln</span>
                                <span className="mm-entry__text">Feste Läden und Vorgaben für generierte Ortschaften, Positionen je Ladentyp.</span>
                            </button>
                        </div>
                    </header>
                </GridItem>

                <GridItem id="mapsList" title="Kartenliste" x="2" y="0" w="10" h="13" contentClassName={PANEL_CONTENT}>
                    <section className="mm-panel" aria-label="Kartenliste">
                        <div className="mm-list-toolbar">
                            <div className="mm-tabs" role="tablist">
                                <button type="button" role="tab" aria-selected={view === VIEW.LIVE} className={view === VIEW.LIVE ? 'is-active' : ''} onClick={() => showView(VIEW.LIVE)}>
                                    Vorhandene Karten ({live.length})
                                </button>
                                <button type="button" role="tab" aria-selected={view === VIEW.DRAFTS} className={view === VIEW.DRAFTS ? 'is-active' : ''} onClick={() => showView(VIEW.DRAFTS)}>
                                    Entwürfe ({drafts.length})
                                </button>
                            </div>
                            <label className="mm-search">
                                <Search size={16} aria-hidden="true" />
                                <input type="search" placeholder="Name, Typ oder Ort" value={search} onChange={(event) => setSearch(event.target.value)} />
                            </label>
                        </div>

                        <Message onClose={() => setActionError(null)}>{error || actionError}</Message>
                        {vttExport.message && <p className="mm-generated__notice" role="status">{vttExport.message}</p>}
                        {notice && <p className={`mm-generated__notice${notice.failed ? ' mm-generated__notice--failed' : ''}`} role="status">{notice.text}</p>}

                        {loading && <Skeleton lines={4} label="Karten werden geladen …" />}
                        {!loading && cards.length === 0 && (
                            <EmptyList view={view} hasSearch={search.trim() !== ''} onNew={() => navigate('/maps/new')} onShowDrafts={() => showView(VIEW.DRAFTS)} draftCount={drafts.length} />
                        )}

                        <ul className="mm-card-grid">
                            {own.map((card) => renderCard(card))}
                        </ul>

                        {generated.length > 0 && (
                            <section className="mm-generated" aria-label="Generierte Interieurs">
                                <h2 className="mm-generated__title">Generierte Interieurs</h2>
                                {generated.map((group) => (
                                    <details key={group.sourceMapId} className="mm-generated__group">
                                        <summary>Interieurs von «{group.sourceName}» ({group.cards.length})</summary>
                                        {view === VIEW.DRAFTS && (
                                            <div className="mm-generated__actions">
                                                <button type="button" className="mm-button mm-button--primary" disabled={busy} onClick={() => publishGroup(group)}
                                                        title="Alle Interieurs dieser Gruppe live schalten; jeder Shop zeigt dann sein Interieur">
                                                    {publishing?.sourceMapId === group.sourceMapId
                                                        ? `Veröffentliche ${publishing.done} von ${publishing.total} …`
                                                        : 'Alle veröffentlichen'}
                                                </button>
                                            </div>
                                        )}
                                        <ul className="mm-card-grid">
                                            {group.cards.map((card) => renderCard(card))}
                                        </ul>
                                    </details>
                                ))}
                            </section>
                        )}
                    </section>
                </GridItem>
            </div>

            {toDelete && (
                <ConfirmDialog
                    title="Karte löschen"
                    text={deleteText(toDelete)}
                    confirmLabel="Löschen"
                    danger
                    busy={busy}
                    onCancel={() => setToDelete(null)}
                    onConfirm={() => act(async () => {
                        await remove(toDelete.id);
                        setToDelete(null);
                    })}
                />
            )}
        </div>
    );
}

function deleteText(card) {
    if (card.isChangeOfLive) return `Den Entwurf von «${card.name}» verwerfen? Die live Karte bleibt unverändert.`;
    if (card.isDraft) return `Den Entwurf «${card.name}» endgültig löschen?`;
    return `Die live Karte «${card.name}» endgültig löschen? Ein offener Entwurf dieser Karte wird ebenfalls gelöscht.`;
}

function EmptyList({ view, hasSearch, onNew, onShowDrafts, draftCount }) {
    if (hasSearch) return <p className="mm-empty">Keine Karte passt zur Suche.</p>;
    if (view === VIEW.DRAFTS) {
        return (
            <div className="mm-empty">
                <p>Es gibt keine offenen Entwürfe.</p>
                <button type="button" className="mm-button mm-button--primary" onClick={onNew}>Neue Karte anlegen</button>
            </div>
        );
    }
    return (
        <div className="mm-empty">
            <MapIcon size={40} aria-hidden="true" />
            <p>Noch keine Karte ist live. Eine Karte wird live, wenn du ihren Entwurf veröffentlichst.</p>
            <div className="mm-row">
                <button type="button" className="mm-button mm-button--primary" onClick={onNew}>Neue Karte anlegen</button>
                {draftCount > 0 && <button type="button" className="mm-button" onClick={onShowDrafts}>Zu den Entwürfen ({draftCount})</button>}
            </div>
        </div>
    );
}

function MapCard({ card, busy, onOpen, onEdit, onCopy, onDelete, onExport, exporting }) {
    const previewUrl = useMapPreviewUrl(card.id, card.hasPreview, card.updatedAt);
    return (
        <li className="mm-card">
            <button type="button" className="mm-card__preview" onClick={onOpen} title="Öffnen">
                {previewUrl ? <img src={previewUrl} alt="" /> : <MapIcon size={42} aria-hidden="true" />}
                <span className={`mm-status mm-status--${card.isDraft ? 'draft' : 'live'}`}>
                    {card.isChangeOfLive ? 'Änderung' : card.statusLabel}
                </span>
            </button>
            <div className="mm-card__body">
                <h3 className="mm-card__title" title={card.name}>{card.name}</h3>
                <p className="mm-card__meta">{card.typeLabel}{card.placeLabel && ` · ${card.placeLabel}`}</p>
                <p className="mm-card__meta mm-muted">
                    {card.isDraft ? `Gespeichert ${card.updatedLabel}` : `Veröffentlicht ${card.publishedLabel}`}
                    {!card.isDraft && card.openDraftId && ' · Entwurf offen'}
                </p>
            </div>
            <div className="mm-card__actions">
                {card.isDraft
                    ? <button type="button" className="mm-button mm-button--primary" onClick={onOpen} disabled={busy}>Weiterzeichnen</button>
                    : <button type="button" className="mm-button mm-button--primary" onClick={onEdit} disabled={busy}>{card.openDraftId ? 'Entwurf öffnen' : 'Bearbeiten'}</button>}
                <button type="button" className="mm-icon-button" onClick={onExport} disabled={busy || exporting}
                        title="Export für Foundry VTT und Universal VTT (ZIP)" aria-label="VTT-Export"><Download size={18} /></button>
                <button type="button" className="mm-icon-button" onClick={onCopy} disabled={busy} title="Als neuen Entwurf kopieren" aria-label="Kopieren"><Copy size={18} /></button>
                <button type="button" className="mm-icon-button mm-icon-button--danger" onClick={onDelete} disabled={busy} title="Löschen" aria-label="Löschen"><Trash2 size={18} /></button>
            </div>
        </li>
    );
}
