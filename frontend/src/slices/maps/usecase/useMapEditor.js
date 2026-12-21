import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';

import { getMap, publishMap, saveMapRender, startEditingMap, updateMap } from '../framework/api/mapGateway.js';
import { canRedo, canUndo, createHistory, execute, redo, redoLabel, sealLast, undo, undoLabel } from './history.js';
import { activeLayer, layerOfElement, snapGrid } from './mapDocument.js';
import { isEditable } from './levels.js';
import { useAutosave } from './useAutosave.js';
import { needsPictures } from './mapPictures.js';

export const TOOL = Object.freeze({
    SELECT: 'SELECT', HAND: 'HAND', STAMP: 'STAMP', PATH: 'PATH', AREA: 'AREA', BRUSH: 'BRUSH', NOTE: 'NOTE',
    STAMP_BRUSH: 'STAMP_BRUSH', ROUGH: 'ROUGH',
});

const initialState = { document: null, history: createHistory() };

function reducer(state, action) {
    switch (action.type) {
        case 'load':
            return { document: action.document, history: createHistory() };
        case 'execute':
            return execute(state.history, state.document, action.command);
        case 'undo':
            return undo(state.history, state.document);
        case 'redo':
            return redo(state.history, state.document);
        case 'seal':
            return { ...state, history: sealLast(state.history) };
        // View settings inside the document (active layer, active level): saved, but not undoable.
        case 'silent':
            return { ...state, document: action.change(state.document) };
        default:
            return state;
    }
}

/**
 * State of the map editor: document with undo/redo, selection, tool, autosave, publishing.
 * A live map opens read only; editing it goes through its draft.
 */
const SNAP_OFF_KEY = 'mapMaker.snapOff';

export function useMapEditor(mapId) {
    const [{ document, history }, dispatch] = useReducer(reducer, initialState);
    const [map, setMap] = useState(null);
    const [loadedVersion, setLoadedVersion] = useState(null);
    const [error, setError] = useState(null);
    const [selection, setSelection] = useState([]);
    const [tool, setTool] = useState(TOOL.SELECT);
    // Switch "Am Raster einrasten" for all maps of this browser; without a stored value the grid snaps (the old behaviour).
    const [snapOff, setSnapOff] = usePersistedState(SNAP_OFF_KEY);
    const previewProvider = useRef(null);
    const layerPictureProvider = useRef(null);
    // All stamp pictures of the map are loaded (set by the canvas): only then the render shows every stamp.
    const [picturesLoaded, setPicturesLoaded] = useState(false);
    const renderStarted = useRef(null);

    const readOnly = map ? map.status !== 'DRAFT' : true;

    const load = useCallback(async () => {
        try {
            const loaded = await getMap(mapId);
            setMap(loaded.summary);
            setLoadedVersion(loaded.version);
            dispatch({ type: 'load', document: loaded.document });
            setSelection([]);
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    }, [mapId]);

    useEffect(() => {
        load();
    }, [load]);

    const autosave = useAutosave({
        mapId, document, initialVersion: loadedVersion, enabled: !readOnly && document != null, previewProvider,
    });

    const run = useCallback((command) => {
        if (!readOnly) dispatch({ type: 'execute', command });
    }, [readOnly]);

    const changeSilently = useCallback((change) => dispatch({ type: 'silent', change }), []);

    // Index of all elements: the selection of thousands of elements stays fast.
    const elementsById = useMemo(
        () => new Map((document?.layers ?? []).flatMap((layer) => layer.elements.map((element) => [element.id, element]))),
        [document],
    );
    const selectedElements = useMemo(
        () => selection.map((id) => elementsById.get(id)).filter(Boolean),
        [elementsById, selection],
    );

    // Elements that disappeared (undo, delete) leave the selection.
    useEffect(() => {
        if (document && selectedElements.length !== selection.length) setSelection(selectedElements.map((element) => element.id));
    }, [document, selectedElements, selection.length]);

    /** Elements that the user may select now: editable layer (not locked, active level, visible). */
    const isSelectable = useCallback((elementId) => {
        const layer = document && layerOfElement(document, elementId);
        return Boolean(layer) && !readOnly && isEditable(layer, document.levels);
    }, [document, readOnly]);

    const saveBasicData = useCallback(async (basicData) => {
        const summary = await updateMap(mapId, basicData);
        setMap(summary);
    }, [mapId]);

    /**
     * Renders the layer pictures of the draft (version: the saved document) and uploads them. Publishing moves them to
     * the live map in the same transaction: viewers get the new pictures at once. Returns false when not rendered.
     */
    const renderDraft = useCallback(async (version) => {
        const provider = layerPictureProvider.current;
        if (!needsPictures(map) || !provider) return false;
        try {
            await saveMapRender(mapId, await provider(), version);
            return true;
        } catch {
            // Not blocking: the editor renders the live map again after publishing.
            return false;
        }
    }, [map, mapId]);

    /**
     * Publishes the draft; publication: what the building stamps create on the place map (see publicationReport.js).
     * Returns { liveId, publication, jobId, rendered }: liveId differs from mapId for a draft of a live map;
     * rendered: the live map has its layer pictures (or needs none, no place).
     */
    const publish = useCallback(async (publication) => {
        const version = await autosave.flush();
        const rendered = await renderDraft(version);
        const result = await publishMap(mapId, version, publication);
        // jobId: markers, shops and NPCs come from a background job; publication is then null.
        return {
            liveId: result.map.summary.id, publication: result.publication, jobId: result.jobId ?? null,
            rendered: rendered || !needsPictures(map),
        };
    }, [autosave, map, mapId, renderDraft]);

    /**
     * Uploads one picture per layer of the live map liveId (place map, interior, world map; see needsPictures).
     * Fallback after publishing when the pictures of the draft failed; live maps without pictures (see below).
     */
    const saveRender = useCallback(async (liveId) => {
        const provider = layerPictureProvider.current;
        if (!needsPictures(map) || !provider) return;
        await saveMapRender(liveId, await provider());
    }, [map]);

    // Live maps from before the render (or after a failed upload) get their picture once the stamps are loaded.
    useEffect(() => {
        if (!map || map.status !== 'LIVE' || map.hasRender || !needsPictures(map) || !picturesLoaded) return;
        if (renderStarted.current === map.id) return;
        renderStarted.current = map.id;
        saveRender(map.id)
            .then(() => setMap((current) => (current?.id === map.id ? { ...current, hasRender: true } : current)))
            .catch(() => {
                // Not blocking: the place map shows "keine Karte" until the next try (next opening of the map).
            });
    }, [map, picturesLoaded, saveRender]);

    /** Live map: opens (or creates) its draft; returns the draft id. */
    const startEditing = useCallback(async () => (await startEditingMap(mapId)).summary.id, [mapId]);

    return {
        map, document, error, readOnly, reload: load,
        run, changeSilently,
        undo: () => dispatch({ type: 'undo' }),
        redo: () => dispatch({ type: 'redo' }),
        seal: () => dispatch({ type: 'seal' }),
        canUndo: canUndo(history), canRedo: canRedo(history), undoLabel: undoLabel(history), redoLabel: redoLabel(history),
        selection, setSelection, selectedElements, elementsById, isSelectable,
        tool, setTool,
        activeLayer: document ? activeLayer(document) : null,
        snapGrid: document && !snapOff ? snapGrid(document) : null,
        // The grid with snap also without the switch: stamp sizes and the cell display follow it.
        cellGrid: document ? snapGrid(document) : null,
        hasSnapGrid: document ? snapGrid(document) !== null : false,
        snapEnabled: !snapOff,
        toggleSnap: () => setSnapOff((current) => !current),
        autosave, previewProvider, layerPictureProvider, picturesLoaded,
        saveBasicData, publish, startEditing, saveRender, setPicturesLoaded,
    };
}
