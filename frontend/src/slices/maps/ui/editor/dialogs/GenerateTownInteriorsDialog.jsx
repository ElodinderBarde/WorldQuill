import { useEffect, useMemo, useRef, useState } from 'react';

import { createMap, getMaps } from '../../../framework/api/mapGateway.js';
import { loadAspects } from '../../../framework/canvas/assetAspects.js';
import { newId } from '../../../framework/newId.js';
import { createInteriorCatalog } from '../../../usecase/generation/interiorGenerator.js';
import { buildingTypeLabel } from '../../../usecase/generation/interiorRooms.js';
import { createRandom, randomSeed } from '../../../usecase/generation/random.js';
import {
    buildingsWithoutInterior, interiorElementIds, interiorMapRequest, townBuildings,
} from '../../../usecase/generation/townInteriors.js';
import { Dialog, Message } from '../../common/Controls.jsx';

/**
 * "Interieurs generieren" on a town map: one new interior map (draft) per building stamp with a building flag. A
 * building that has an interior from this town already is skipped, so a second run only adds the new buildings.
 * The maps appear in the map list under "Generierte Interieurs" of this town.
 */
export default function GenerateTownInteriorsDialog({ editor, library, onClose, onGenerated }) {
    const { document, map } = editor;
    const townMap = useMemo(() => ({ id: map.draftOfId ?? map.id, placeId: map.placeId, worldId: map.worldId }), [map]);
    const buildings = useMemo(() => townBuildings(document, library.byId), [document, library.byId]);
    const [existing, setExisting] = useState(null);
    const [progress, setProgress] = useState(null);
    const [error, setError] = useState(null);
    const cancelled = useRef(false);

    useEffect(() => {
        getMaps().then((summaries) => setExisting(interiorElementIds(summaries, townMap.id))).catch((err) => setError(err.message));
    }, [townMap.id]);

    const pending = existing ? buildingsWithoutInterior(buildings, existing) : [];
    const busy = progress !== null;

    const generate = async () => {
        cancelled.current = false;
        setError(null);
        setProgress({ done: 0, total: pending.length });
        const created = [];
        try {
            const interiorAssets = library.assets.filter((asset) => asset.section === 'INTERIOR');
            const aspects = await loadAspects(interiorAssets);
            const catalog = createInteriorCatalog(interiorAssets, (asset) => aspects.get(asset.id) ?? null);
            const random = createRandom(randomSeed());
            for (const building of pending) {
                if (cancelled.current) break;
                const { request } = interiorMapRequest({ building, townMap, catalog, random, newId });
                created.push(await createMap(request));
                setProgress({ done: created.length, total: pending.length });
            }
            onGenerated(created.length);
            onClose();
        } catch (err) {
            setError(`${created.length} Interieurs angelegt, dann ein Fehler: ${err.message}`);
            setProgress(null);
        }
    };

    const byType = pending.reduce((counts, building) => counts.set(building.buildingType, (counts.get(building.buildingType) ?? 0) + 1), new Map());

    return (
        <Dialog
            title="Interieurs generieren"
            onClose={busy ? () => { cancelled.current = true; } : onClose}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={busy ? () => { cancelled.current = true; } : onClose}>
                        {busy ? 'Abbrechen nach diesem Gebäude' : 'Schliessen'}
                    </button>
                    <button type="button" className="mm-button mm-button--primary" onClick={generate} disabled={busy || pending.length === 0}>
                        {busy ? `Generiere ${progress.done} von ${progress.total} …` : `${pending.length} Interieurs generieren`}
                    </button>
                </>
            )}
        >
            <p className="mm-hint">
                Jedes Gebäude mit Gebäude-Flag auf der untersten Ebene bekommt eine eigene Interieur-Karte (Entwurf) mit Räumen,
                Türen, Fenstern und Möbeln passend zum Gebäudetyp. Die Grösse folgt dem Stempel. Die Karten stehen in der Kartenliste
                unter «Generierte Interieurs». Gebäude mit einem Interieur aus dieser Karte überspringt der Generator.
            </p>
            {error && <Message>{error}</Message>}
            {existing === null && !error && <p className="mm-muted">Vorhandene Interieurs werden geprüft …</p>}
            {existing !== null && (
                <p>
                    {buildings.length} Gebäude, davon {buildings.length - pending.length} schon mit Interieur.
                    {pending.length > 0 && ` Neu: ${[...byType].map(([type, count]) => `${count} × ${buildingTypeLabel(type)}`).join(', ')}.`}
                </p>
            )}
        </Dialog>
    );
}
