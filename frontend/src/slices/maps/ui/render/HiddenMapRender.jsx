import { useEffect, useState } from 'react';

import { DEFAULT_TOOL_SETTINGS } from '../../usecase/editorTools.js';
import { useAssetLibrary } from '../../usecase/useAssetLibrary.js';
import { useMapEditor } from '../../usecase/useMapEditor.js';
import { needsPictures } from '../../usecase/mapPictures.js';
import MapCanvas, { fitView } from '../editor/canvas/MapCanvas.jsx';
import '../MapMaker.css';

// Stage size of the hidden canvas; the layer pictures have their own size (MAP_PICTURE.LAYER), whatever the stage.
const STAGE_WIDTH = 1024;
const STAGE_HEIGHT = 768;
// A render that neither succeeds nor fails (upload hangs) must not stop the queue.
const RENDER_TIMEOUT_MILLIS = 120_000;
const HIDDEN_STYLE = {
    position: 'fixed', left: -2 * STAGE_WIDTH, top: 0, width: STAGE_WIDTH, height: STAGE_HEIGHT, pointerEvents: 'none', overflow: 'hidden',
};
const ignore = () => {};

/**
 * Editor of one live map without screen: it opens read only (no autosave) and renders the missing layer pictures by
 * itself once the stamps are loaded (useMapEditor). onDone: rendered, nothing to render, failed or timed out.
 */
export default function HiddenMapRender({ mapId, onDone }) {
    const editor = useMapEditor(mapId);
    const library = useAssetLibrary(editor.map?.type);
    const [view, setView] = useState(null);
    const { document, map, error } = editor;

    useEffect(() => {
        if (document && !view) setView(fitView(document.size, STAGE_WIDTH, STAGE_HEIGHT));
    }, [document, view]);

    // A map without need for pictures gets none (useMapEditor.saveRender): such a map is done as well.
    const finished = error != null || (map != null && (map.hasRender || map.status !== 'LIVE' || !needsPictures(map)));
    useEffect(() => {
        if (finished) onDone();
    }, [finished, onDone]);

    useEffect(() => {
        const timer = setTimeout(onDone, RENDER_TIMEOUT_MILLIS);
        return () => clearTimeout(timer);
    }, [onDone]);

    return (
        <div style={HIDDEN_STYLE} aria-hidden="true">
            {view && (
                <MapCanvas editor={editor} assetsById={library.byId} libraryLoaded={library.loaded} toolSettings={DEFAULT_TOOL_SETTINGS}
                           armedAsset={null} view={view} setView={setView} onCursor={ignore} onMessage={ignore} spaceDown={false} />
            )}
        </div>
    );
}
