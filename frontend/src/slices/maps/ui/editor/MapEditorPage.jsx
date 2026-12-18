import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft, Armchair, Brush, Building2, Globe, Hand, Magnet, Maximize, MousePointer2, PenLine, Pentagon, Redo2, Send, Settings, Stamp, StickyNote, Undo2,
    Mountain, Trees, Wand2, ZoomIn, ZoomOut,
} from 'lucide-react';

import { newId } from '../../framework/newId.js';
import { arrowStep, DEFAULT_TOOL_SETTINGS, duplicateElements, moveElement } from '../../usecase/editorTools.js';
import { cellLabel } from '../../usecase/grid.js';
import { addElements, batch, changeElements, deleteElements } from '../../usecase/history.js';
import { isEditable } from '../../usecase/levels.js';
import { clampSidePanelWidth } from '../../usecase/sidePanelWidth.js';
import { formatDateTime, formatMeters } from '../../usecase/mapLabels.js';
import { BRUSH_MODE, ELEMENT_TYPE, FILL_MODE, layerOfElement, MAP_TYPE, mirrorStamps } from '../../usecase/mapDocument.js';
import { mapTypeInfo } from '../../usecase/mapWizard.js';
import { elementCenter } from '../../usecase/elementList.js';
import { quarterTurn } from '../../usecase/rotation.js';
import { useAssetLibrary } from '../../usecase/useAssetLibrary.js';
import { SAVE_STATUS } from '../../usecase/useAutosave.js';
import { TOOL, useMapEditor } from '../../usecase/useMapEditor.js';
import { IconButton, Message } from '../common/Controls.jsx';
import MapCanvas, { clampScale, fitView } from './canvas/MapCanvas.jsx';
import { settlementReportText } from '../../usecase/generation/settlementReport.js';
import { MAP_PUBLICATION_JOB, publicationReportText } from '../../usecase/publicationReport.js';
import { jobProgressShare, jobProgressText, JOB_STATUS } from '@/slices/jobs/usecase/jobState.js';
import { useJobTracker } from '@/slices/jobs/usecase/useJobTracker.js';
import AssetDialog from './dialogs/AssetDialog.jsx';
import BrushImportDialog from './dialogs/BrushImportDialog.jsx';
import GenerateTownInteriorsDialog from './dialogs/GenerateTownInteriorsDialog.jsx';
import { TOWN_MAP_TYPES } from '../../usecase/generation/townInteriors.js';
import { getMap, publishMap } from '../../framework/api/mapGateway.js';
import { interiorPublishText, publishInteriors } from '../../usecase/interiorPublishing.js';
import { interiorRenders } from '../../usecase/interiorRenderQueue.js';
import GenerateSettlementDialog from './dialogs/GenerateSettlementDialog.jsx';
import GenerateInteriorDialog from './dialogs/GenerateInteriorDialog.jsx';
import GenerateWorldDialog from './dialogs/GenerateWorldDialog.jsx';
import { worldReportText } from '../../usecase/generation/worldCommand.js';
import FillFieldsDialog from './dialogs/FillFieldsDialog.jsx';
import FillBuildingsDialog from './dialogs/FillBuildingsDialog.jsx';
import { interiorReportText } from '../../usecase/generation/interiorCommand.js';
import PublishDialog from './dialogs/PublishDialog.jsx';
import MapSettingsDialog from './dialogs/MapSettingsDialog.jsx';
import ElementListPanel from './ElementListPanel.jsx';
import LayerPanel from './LayerPanel.jsx';
import LibraryPanel from './LibraryPanel.jsx';
import PropertiesPanel from './PropertiesPanel.jsx';
import '../MapMaker.css';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import SidePanelResizer from './SidePanelResizer.jsx';

const TOOLS = [
    { id: TOOL.SELECT, label: 'Auswählen', key: 'v', icon: MousePointer2 },
    { id: TOOL.HAND, label: 'Ansicht verschieben', key: 'h', icon: Hand },
    { id: TOOL.STAMP, label: 'Stempel', key: 's', icon: Stamp },
    { id: TOOL.PATH, label: 'Pfad (Mauer, Strasse, Fluss)', key: 'l', icon: PenLine },
    { id: TOOL.AREA, label: 'Fläche', key: 'f', icon: Pentagon },
    { id: TOOL.BRUSH, label: 'Pinsel', key: 'b', icon: Brush },
    { id: TOOL.STAMP_BRUSH, label: 'Stempelpinsel (Wald, Steine, Büsche streuen)', key: 'k', icon: Trees },
    { id: TOOL.ROUGH, label: 'Felspinsel (Höhlenwände, Gelände, Klippen)', key: 'w', icon: Mountain },
    { id: TOOL.NOTE, label: 'Notiz', key: 'n', icon: StickyNote },
];
const DRAWING_TOOLS = new Set([TOOL.STAMP, TOOL.PATH, TOOL.AREA, TOOL.BRUSH, TOOL.NOTE, TOOL.STAMP_BRUSH, TOOL.ROUGH]);
const LEFT_TABS = [
    { id: 'library', label: 'Bibliothek' },
    { id: 'layers', label: 'Ebenen' },
    { id: 'elements', label: 'Elemente' },
];
const BUTTON_ZOOM = 1.4;
// Width of the left side panel, the same for all maps of this browser (see sidePanelWidth.js).
const SIDE_PANEL_WIDTH_KEY = 'mapMaker.sidePanelWidth';
// Phone (narrow screen): the map uses the whole width, a bar switches to the left or the right panel over it.
const PHONE_PANES = [
    { id: 'map', label: 'Karte' },
    { id: 'left', label: 'Bibliothek' },
    { id: 'right', label: 'Eigenschaften' },
];
const MESSAGE_MILLIS = 6000;

const SAVE_LABEL = {
    [SAVE_STATUS.SAVED]: 'Gespeichert',
    [SAVE_STATUS.PENDING]: 'Änderungen …',
    [SAVE_STATUS.SAVING]: 'Speichert …',
    [SAVE_STATUS.ERROR]: 'Nicht gespeichert',
    [SAVE_STATUS.CONFLICT]: 'Konflikt',
};

const isTyping = (target) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable;

/** The map editor ("MapBuilder"). A draft is editable and saves itself; a live map opens read only. */
export default function MapEditorPage() {
    const { mapId } = useParams();
    const navigate = useNavigate();
    const editor = useMapEditor(Number(mapId));
    const library = useAssetLibrary(editor.map?.type);
    const [view, setView] = useState(null);
    const [stageSize, setStageSize] = useState(null);
    const [cursor, setCursor] = useState(null);
    const [toolSettings, setToolSettings] = useState(DEFAULT_TOOL_SETTINGS);
    const [armedAsset, setArmedAsset] = useState(null);
    const [leftTab, setLeftTab] = useState('library');
    const [storedSideWidth, setStoredSideWidth] = usePersistedState(SIDE_PANEL_WIDTH_KEY);
    const sideWidth = clampSidePanelWidth(storedSideWidth);
    const [phonePane, setPhonePane] = useState('map');
    const [dialog, setDialog] = useState(null);
    const [message, setMessage] = useState(null);
    const [spaceDown, setSpaceDown] = useState(false);
    const [busy, setBusy] = useState(false);
    const messageTimer = useRef(null);

    const { document, readOnly, tool, setTool, selection, setSelection, selectedElements, run, map } = editor;

    const showMessage = useCallback((text) => {
        setMessage(text);
        clearTimeout(messageTimer.current);
        messageTimer.current = setTimeout(() => setMessage(null), MESSAGE_MILLIS);
    }, []);

    // Markers, shops and NPCs of a publication come from a background job of the live map.
    const publicationJob = useJobTracker(MAP_PUBLICATION_JOB, readOnly ? map?.id : null,
        (report) => showMessage(publicationReportText(report) || 'Ortskarte aktualisiert.'));

    // First view: the whole map.
    useEffect(() => {
        if (document && stageSize && !view) setView(fitView(document.size, stageSize.width, stageSize.height));
    }, [document, stageSize, view]);

    // A live map allows only looking.
    useEffect(() => {
        if (readOnly && DRAWING_TOOLS.has(tool)) setTool(TOOL.SELECT);
    }, [readOnly, tool, setTool]);

    const fit = useCallback(() => stageSize && setView(fitView(document.size, stageSize.width, stageSize.height)), [document, stageSize]);

    /** Moves the view so that the element lies in the middle of the canvas (element list). */
    const focusElement = useCallback((element) => {
        if (!stageSize) return;
        const centre = elementCenter(element);
        setView((current) => ({ ...current, x: stageSize.width / 2 - centre.x * current.scale, y: stageSize.height / 2 - centre.y * current.scale }));
    }, [stageSize]);

    const zoomBy = (factor) => setView((current) => {
        const scale = clampScale(current.scale * factor, document.size);
        const centre = { x: stageSize.width / 2, y: stageSize.height / 2 };
        const world = { x: (centre.x - current.x) / current.scale, y: (centre.y - current.y) / current.scale };
        return { scale, x: centre.x - world.x * scale, y: centre.y - world.y * scale };
    });

    const deleteSelection = useCallback(() => {
        if (readOnly || selection.length === 0) return;
        run(deleteElements(selection, selection.length === 1 ? 'Löschen' : `${selection.length} Elemente löschen`));
        setSelection([]);
    }, [readOnly, selection, run, setSelection]);

    const duplicateSelection = useCallback(() => {
        if (readOnly || selectedElements.length === 0) return;
        const offset = editor.snapGrid ? editor.snapGrid.cellM : 1;
        const copies = duplicateElements(selectedElements, newId, offset);
        const commands = copies.map((copy, index) => addElements(layerOfElement(document, selectedElements[index].id).id, [copy]));
        run(batch(commands, 'Duplizieren'));
        setSelection(copies.map((copy) => copy.id));
    }, [readOnly, selectedElements, editor.snapGrid, document, run, setSelection]);

    const moveSelection = useCallback((dx, dy) => {
        if (readOnly || selectedElements.length === 0) return;
        run(changeElements(selectedElements, selectedElements.map((element) => moveElement(element, dx, dy)), 'Verschieben', `arrow:${selection.join(',')}`));
    }, [readOnly, selectedElements, selection, run]);

    const rotateSelection = useCallback(() => {
        if (readOnly || selectedElements.length === 0) return;
        run(changeElements(selectedElements, quarterTurn(selectedElements), 'Drehen'));
    }, [readOnly, selectedElements, run]);

    const mirrorSelection = useCallback(() => {
        const stamps = selectedElements.filter((element) => element.type === ELEMENT_TYPE.STAMP);
        if (readOnly || stamps.length === 0) return;
        run(changeElements(stamps, mirrorStamps(stamps), 'Spiegeln'));
    }, [readOnly, selectedElements, run]);

    // Keyboard shortcuts.
    useEffect(() => {
        const onKeyDown = (event) => {
            if (isTyping(event.target) || dialog) return;
            const ctrl = event.ctrlKey || event.metaKey;
            const key = event.key.toLowerCase();
            if (key === ' ') {
                setSpaceDown(true);
                event.preventDefault();
                return;
            }
            if (ctrl && key === 'z' && !event.shiftKey) editor.undo();
            else if (ctrl && (key === 'y' || (key === 'z' && event.shiftKey))) editor.redo();
            else if (ctrl && key === 'd') duplicateSelection();
            else if (ctrl && key === 'a') {
                const layer = editor.activeLayer;
                if (layer && isEditable(layer, document.levels)) setSelection(layer.elements.map((element) => element.id));
            } else if (key === 'delete' || key === 'backspace') deleteSelection();
            else if (key === 'escape') {
                if (selection.length) setSelection([]);
                else setTool(TOOL.SELECT);
                setArmedAsset(null);
            } else if (key.startsWith('arrow') && selection.length) {
                const step = arrowStep(editor.snapGrid, event.shiftKey);
                const dx = key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0;
                const dy = key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0;
                moveSelection(dx, dy);
            } else if (key === 'r' && !ctrl) rotateSelection();
            else if (key === 'm' && !ctrl) mirrorSelection();
            else if (key === '0' && !ctrl) fit();
            else if (key === 'g' && !ctrl) editor.toggleSnap();
            else if (!ctrl && !event.altKey) {
                const match = TOOLS.find((entry) => entry.key === key);
                if (!match || (readOnly && DRAWING_TOOLS.has(match.id))) return;
                setTool(match.id);
            } else return;
            event.preventDefault();
        };
        const onKeyUp = (event) => {
            if (event.key === ' ') setSpaceDown(false);
            // Arrow moves of one key press form one undo step.
            if (event.key.startsWith('Arrow')) editor.seal();
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, [editor, document, dialog, selection, readOnly, deleteSelection, duplicateSelection, moveSelection, rotateSelection, mirrorSelection, fit, setSelection, setTool]);

    /** Click on an asset of the library: stamp to place, brush tip or texture of the tools. */
    const arm = (asset) => {
        if (readOnly) return;
        // On a phone the library covers the map: back to the map to place the chosen asset.
        setPhonePane('map');
        if (asset.section === 'BRUSH') {
            // A tip serves painting and blending; only the pattern mode has no tip.
            setToolSettings((current) => {
                const mode = current.brush.mode === BRUSH_MODE.BLEND ? BRUSH_MODE.BLEND : BRUSH_MODE.TIP;
                return { ...current, brush: { ...current.brush, mode, assetId: asset.id, spacing: asset.brushSpacing ?? current.brush.spacing } };
            });
            setTool(TOOL.BRUSH);
        } else if (asset.section === 'TEXTURE') {
            setToolSettings((current) => ({ ...current, areaFill: { ...current.areaFill, mode: FILL_MODE.TEXTURE, textureAssetId: asset.id } }));
            setTool(TOOL.AREA);
        } else {
            setArmedAsset(asset);
            setTool(TOOL.STAMP);
        }
    };

    const leave = async () => {
        if (!readOnly && editor.autosave.isDirty()) await editor.autosave.flush();
        navigate(map?.status === 'DRAFT' ? '/maps?ansicht=entwuerfe' : '/maps');
    };

    // Interior drafts of this town map go live after it; their pictures come from the render queue.
    const publishTownInteriors = async (interiorDrafts) => {
        if (interiorDrafts.length === 0) return '';
        const result = await publishInteriors(interiorDrafts, { getMap, publishMap });
        interiorRenders.enqueue(result.liveIds);
        return interiorPublishText(result);
    };

    const publish = async (publicationChoice, interiorDrafts = []) => {
        setBusy(true);
        try {
            // The render must not show the selection glow.
            editor.setSelection([]);
            // The pictures of the draft are rendered and uploaded before the publish call (useMapEditor.publish).
            const { liveId, publication, jobId, rendered } = await editor.publish(publicationChoice);
            setDialog(null);
            if (jobId != null) publicationJob.track(jobId);
            const interiorText = await publishTownInteriors(interiorDrafts);
            const publicationText = [publicationReportText(publication), interiorText].filter(Boolean).join(' ');
            try {
                if (!rendered) await editor.saveRender(liveId);
                if (publicationText) showMessage(publicationText);
            } catch (err) {
                showMessage(`Veröffentlicht. Das Kartenbild für die Ortschaft fehlt noch: ${err.message} ${publicationText}`);
            }
            // A new map keeps its id when it goes live: the route stays, so the editor reloads itself.
            if (liveId === Number(mapId)) await editor.reload();
            else navigate(`/maps/${liveId}`, { replace: true });
        } catch (err) {
            showMessage(`Veröffentlichen fehlgeschlagen: ${err.message}`);
        } finally {
            setBusy(false);
        }
    };

    const startEditing = async () => {
        setBusy(true);
        try {
            navigate(`/maps/${await editor.startEditing()}`);
        } catch (err) {
            showMessage(err.message);
        } finally {
            setBusy(false);
        }
    };

    if (editor.error && !document) {
        return (
            <div className="mm-page">
                <Message>{`Die Karte ist nicht ladbar: ${editor.error}`}</Message>
                <button type="button" className="mm-button" onClick={() => navigate('/maps')}><ArrowLeft size={16} /> Zur Übersicht</button>
            </div>
        );
    }
    if (!document || !map) return <div className="mm-page"><Skeleton block label="Karte wird geladen …" /></div>;

    const { status } = editor.autosave;
    const grid = editor.cellGrid;

    return (
        <div className="mm-editor">
            <header className="mm-editor__top">
                <IconButton icon={ArrowLeft} label="Zur Übersicht" onClick={leave} />
                <div className="mm-editor__title">
                    <strong title={map.name}>{map.name}</strong>
                    <span className={`mm-status mm-status--${readOnly ? 'live' : 'draft'}`}>{readOnly ? 'Live' : map.draftOfId ? 'Änderung' : 'Entwurf'}</span>
                </div>
                <div className="mm-toolbar" role="toolbar" aria-label="Werkzeuge">
                    {TOOLS.filter((entry) => !readOnly || !DRAWING_TOOLS.has(entry.id)).map((entry) => (
                        <IconButton key={entry.id} icon={entry.icon} label={entry.label} shortcut={entry.key.toUpperCase()} active={tool === entry.id} onClick={() => setTool(entry.id)} />
                    ))}
                </div>
                <div className="mm-toolbar">
                    <IconButton icon={Undo2} label={editor.undoLabel ? `Rückgängig: ${editor.undoLabel}` : 'Rückgängig'} shortcut="Ctrl+Z" onClick={editor.undo} disabled={!editor.canUndo} />
                    <IconButton icon={Redo2} label={editor.redoLabel ? `Wiederholen: ${editor.redoLabel}` : 'Wiederholen'} shortcut="Ctrl+Y" onClick={editor.redo} disabled={!editor.canRedo} />
                </div>
                <div className="mm-toolbar">
                    <IconButton icon={ZoomOut} label="Verkleinern" onClick={() => zoomBy(1 / BUTTON_ZOOM)} />
                    <span className="mm-zoom">{view ? `${Math.round(view.scale * document.metersPerPixel * 100)} %` : ''}</span>
                    <IconButton icon={ZoomIn} label="Vergrössern" onClick={() => zoomBy(BUTTON_ZOOM)} />
                    <IconButton icon={Maximize} label="Ganze Karte" shortcut="0" onClick={fit} />
                </div>
                {!readOnly && (
                    <div className="mm-toolbar">
                        <IconButton icon={Magnet} shortcut="G" active={editor.snapEnabled} onClick={editor.toggleSnap}
                                    label={editor.hasSnapGrid
                                        ? `Am Raster einrasten: ${editor.snapEnabled ? 'an' : 'aus'} (Alt beim Ziehen hebt es auf)`
                                        : 'Am Raster einrasten (keine Raster-Ebene mit Einrasten)'} />
                    </div>
                )}
                <span className="mm-spacer" />
                {!readOnly && (
                    <span className={`mm-save mm-save--${status.toLowerCase()}`} title={editor.autosave.message ?? (editor.autosave.lastSavedAt ? `Zuletzt ${formatDateTime(editor.autosave.lastSavedAt)}` : '')}>
                        {SAVE_LABEL[status]}
                    </span>
                )}
                {!readOnly && map?.type === MAP_TYPE.INTERIOR && (
                    <IconButton icon={Armchair} label="Interieur generieren" onClick={() => setDialog({ type: 'interior' })} />
                )}
                {!readOnly && map?.type === MAP_TYPE.WORLD && (
                    <IconButton icon={Globe} label="Weltkarte generieren" onClick={() => setDialog({ type: 'world' })} />
                )}
                {!readOnly && map?.type !== MAP_TYPE.INTERIOR && map?.type !== MAP_TYPE.WORLD && (
                    <IconButton icon={Wand2} label="Ortschaft generieren" onClick={() => setDialog({ type: 'generate' })} />
                )}
                {/* Interiors are new maps: also a live (read-only) town map offers them. */}
                {TOWN_MAP_TYPES.has(map?.type) && (
                    <IconButton icon={Building2} label="Interieurs aller Gebäude generieren" onClick={() => setDialog({ type: 'townInteriors' })} />
                )}
                {!readOnly && <IconButton icon={Settings} label="Karteneinstellungen" onClick={() => setDialog({ type: 'settings' })} />}
                {readOnly
                    ? <button type="button" className="mm-button mm-button--primary" onClick={startEditing} disabled={busy}>{map.openDraftId ? 'Entwurf öffnen' : 'Bearbeiten'}</button>
                    : <button type="button" className="mm-button mm-button--primary" onClick={() => setDialog({ type: 'publish' })} disabled={busy}><Send size={16} aria-hidden="true" /> Veröffentlichen</button>}
            </header>

            {status === SAVE_STATUS.CONFLICT && (
                <div className="mm-banner mm-banner--warning" role="alert">
                    Diese Karte wurde an einem anderen Ort gespeichert (anderer Tab oder anderes Gerät). Das Speichern ist angehalten.
                    <button type="button" className="mm-button" onClick={() => editor.reload()}>Andere Version laden</button>
                    <button type="button" className="mm-button" onClick={() => editor.autosave.overwrite()}>Meine Version behalten</button>
                </div>
            )}
            {publicationJob.job && (
                <div className={`mm-banner${publicationJob.job.status === JOB_STATUS.FAILED ? ' mm-banner--warning' : ''}`} role="status">
                    <span>Ortskarte (Markierungen, Shops, NPCs): {jobProgressText(publicationJob.job, 'Gebäude')}</span>
                    {jobProgressShare(publicationJob.job) !== null && (
                        <progress className="mm-banner__progress" value={jobProgressShare(publicationJob.job)} max={1} />
                    )}
                    {publicationJob.error && <span>Stand nicht abrufbar: {publicationJob.error}</span>}
                    {publicationJob.job.status === JOB_STATUS.FAILED && (
                        <>
                            <button type="button" className="mm-button" onClick={publicationJob.retry}>Erneut versuchen</button>
                            <button type="button" className="mm-button" onClick={publicationJob.dismiss}>Ausblenden</button>
                        </>
                    )}
                </div>
            )}
            {readOnly && (
                <div className="mm-banner">Diese Karte ist live und nur zum Ansehen. «{map.openDraftId ? 'Entwurf öffnen' : 'Bearbeiten'}» öffnet einen Entwurf; die live Karte bleibt bis zum Veröffentlichen unverändert.</div>
            )}

            <div className="mm-phone-panes mm-segmented mm-segmented--small" role="tablist" aria-label="Ansicht">
                {PHONE_PANES.map((pane) => (
                    <button key={pane.id} type="button" role="tab" aria-selected={phonePane === pane.id} className={phonePane === pane.id ? 'is-selected' : ''}
                            onClick={() => setPhonePane(pane.id)}>{pane.label}</button>
                ))}
            </div>

            <div className={`mm-editor__body mm-editor__body--${phonePane}`} style={{ '--mm-left-width': `${sideWidth}px` }}>
                <aside className="mm-editor__left">
                    <SidePanelResizer width={sideWidth} onWidth={setStoredSideWidth} />
                    <div className="mm-tabs mm-tabs--panel" role="tablist">
                        {LEFT_TABS.map((tab) => (
                            <button key={tab.id} type="button" role="tab" aria-selected={leftTab === tab.id} className={leftTab === tab.id ? 'is-active' : ''} onClick={() => setLeftTab(tab.id)}>{tab.label}</button>
                        ))}
                    </div>
                    {leftTab === 'elements' && <ElementListPanel editor={editor} assetsById={library.byId} onFocus={focusElement} />}
                    {leftTab === 'library' && (
                        <LibraryPanel
                            library={library}
                            mapTypeLabel={mapTypeInfo(map.type).label}
                            armedId={tool === TOOL.STAMP ? armedAsset?.id : tool === TOOL.BRUSH ? toolSettings.brush.assetId : null}
                            readOnly={readOnly}
                            onArm={arm}
                            onUpload={() => setDialog({ type: 'asset', asset: null })}
                            onImportBrush={() => setDialog({ type: 'brushes' })}
                            onEdit={(asset) => setDialog({ type: 'asset', asset })}
                        />
                    )}
                    {leftTab === 'layers' && <div className="mm-editor__scroll"><LayerPanel editor={editor} /></div>}
                    <Message onClose={() => library.setError(null)}>{library.error}</Message>
                </aside>

                <section className="mm-editor__canvas">
                    {view && (
                        <MapCanvas
                            editor={editor}
                            assetsById={library.byId}
                            libraryLoaded={library.loaded}
                            toolSettings={toolSettings}
                            armedAsset={armedAsset}
                            view={view}
                            setView={setView}
                            onCursor={setCursor}
                            onMessage={showMessage}
                            spaceDown={spaceDown}
                            onStageSize={setStageSize}
                        />
                    )}
                    {!view && <InitialSize onSize={setStageSize} />}
                    {message && <div className="mm-toast" role="status">{message}</div>}
                </section>

                <aside className="mm-editor__right">
                    <PropertiesPanel
                        editor={editor}
                        assetsById={library.byId}
                        library={library}
                        toolSettings={toolSettings}
                        setToolSettings={setToolSettings}
                        armedAsset={armedAsset}
                        onDuplicate={duplicateSelection}
                        onDelete={deleteSelection}
                        onOpenSettings={() => setDialog({ type: 'settings' })}
                        onFillFields={(area) => setDialog({ type: 'fields', area })}
                        onFillBuildings={(area) => setDialog({ type: 'buildings', area })}
                        onMessage={showMessage}
                    />
                </aside>
            </div>

            <footer className="mm-editor__status">
                <span>{cursor ? `x ${formatMeters(cursor.x)} · y ${formatMeters(cursor.y)}` : ' '}</span>
                {grid && cursor && <span>Feld {cellLabel(grid, cursor.x, cursor.y)}</span>}
                <span>Ebene: {editor.activeLayer?.name ?? '-'}</span>
                {selection.length > 0 && <span>{selection.length} ausgewählt</span>}
                <span className="mm-spacer" />
                <span>{formatMeters(document.size.widthM)} × {formatMeters(document.size.heightM)}</span>
            </footer>

            {dialog?.type === 'publish' && (
                <PublishDialog map={map} document={document} busy={busy} onCancel={() => setDialog(null)} onConfirm={publish} />
            )}
            {dialog?.type === 'settings' && <MapSettingsDialog editor={editor} onClose={() => setDialog(null)} />}
            {dialog?.type === 'generate' && (
                <GenerateSettlementDialog
                    editor={editor}
                    library={library}
                    onClose={() => setDialog(null)}
                    onGenerated={(report) => showMessage(settlementReportText(report))}
                />
            )}
            {dialog?.type === 'world' && (
                <GenerateWorldDialog
                    editor={editor}
                    onClose={() => setDialog(null)}
                    onGenerated={(report) => showMessage(worldReportText(report))}
                />
            )}
            {dialog?.type === 'interior' && (
                <GenerateInteriorDialog
                    editor={editor}
                    library={library}
                    onClose={() => setDialog(null)}
                    onGenerated={(report) => showMessage(interiorReportText(report))}
                />
            )}
            {dialog?.type === 'fields' && (
                <FillFieldsDialog
                    editor={editor}
                    area={dialog.area}
                    onClose={() => setDialog(null)}
                    onFilled={(count) => showMessage(`${count} Felder angelegt (eine Gruppe).`)}
                />
            )}
            {dialog?.type === 'buildings' && (
                <FillBuildingsDialog
                    editor={editor}
                    area={dialog.area}
                    library={library}
                    mapType={map.type}
                    onClose={() => setDialog(null)}
                    onFilled={(count) => showMessage(`${count} Gebäude gesetzt (eine Gruppe).`)}
                />
            )}
            {dialog?.type === 'asset' && <AssetDialog asset={dialog.asset} section={library.section} library={library} onClose={() => setDialog(null)} />}
            {dialog?.type === 'townInteriors' && (
                <GenerateTownInteriorsDialog
                    editor={editor}
                    library={library}
                    onClose={() => setDialog(null)}
                    onGenerated={(count) => showMessage(`${count} Interieurs angelegt. Kartenliste: «Generierte Interieurs».`)}
                />
            )}
            {dialog?.type === 'brushes' && (
                <BrushImportDialog
                    library={library}
                    onClose={() => setDialog(null)}
                    onImported={(created) => {
                        showMessage(`${created.length} Pinsel importiert. Umbenennen: Stift-Symbol am Pinsel.`);
                        if (created[0]) arm(created[0]);
                    }}
                />
            )}
        </div>
    );
}

/** Measures the canvas area once before the first view exists. */
function InitialSize({ onSize }) {
    const ref = useRef(null);
    useEffect(() => {
        const rect = ref.current.getBoundingClientRect();
        onSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
    }, [onSize]);
    return <div ref={ref} className="mm-canvas" />;
}
