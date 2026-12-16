import { useState } from 'react';

import { newId } from '../../../framework/newId.js';
import { assetImage } from '../../../framework/canvas/assetImages.js';
import { interiorCommand } from '../../../usecase/generation/interiorCommand.js';
import { autoRoomCount, buildingRect, createInteriorCatalog, generateInterior } from '../../../usecase/generation/interiorGenerator.js';
import { BUILDING_TYPES, maxRoomsOf } from '../../../usecase/generation/interiorRooms.js';
import { createRandom, randomSeed } from '../../../usecase/generation/random.js';
import { elementCount } from '../../../usecase/mapDocument.js';
import { formatMeters } from '../../../usecase/mapLabels.js';
import { Dialog, Field, Message } from '../../common/Controls.jsx';

const RANDOM_TYPE = '';
const AUTO_ROOMS = '';

/** Aspects of the interior stamps (picture width / height), so the furniture keeps its form. */
async function loadAspects(assets) {
    const results = await Promise.allSettled(assets.map((asset) => assetImage(asset)));
    const aspects = new Map();
    results.forEach((result, index) => {
        if (result.status !== 'fulfilled') return;
        const width = result.value.naturalWidth || result.value.width;
        const height = result.value.naturalHeight || result.value.height;
        if (width > 0 && height > 0) aspects.set(assets[index].id, width / height);
    });
    return aspects;
}

function buildingOf(document) {
    try {
        return { building: buildingRect(document.size.widthM, document.size.heightM), error: null };
    } catch (err) {
        return { building: null, error: err.message };
    }
}

/**
 * Decision window of the interior generation: building type and number of rooms. The building fills the map; the
 * result goes into the map once (Ctrl+Z removes it), afterwards the user changes it by hand.
 */
export default function GenerateInteriorDialog({ editor, library, onClose, onGenerated }) {
    const { document } = editor;
    const [buildingType, setBuildingType] = useState(RANDOM_TYPE);
    const [rooms, setRooms] = useState(AUTO_ROOMS);
    const [seed, setSeed] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const existing = elementCount(document);
    const { building, error: sizeError } = buildingOf(document);
    const roomLimit = buildingType === RANDOM_TYPE ? null : maxRoomsOf(buildingType);

    const generate = async () => {
        setBusy(true);
        setError(null);
        try {
            const usedSeed = seed === '' ? randomSeed() : Number(seed);
            const random = createRandom(usedSeed);
            const type = buildingType === RANDOM_TYPE ? random.pick(BUILDING_TYPES).key : buildingType;
            const interiorAssets = library.assets.filter((asset) => asset.section === 'INTERIOR');
            const aspects = await loadAspects(interiorAssets);
            const result = generateInterior({
                widthM: document.size.widthM,
                heightM: document.size.heightM,
                choices: { buildingType: type, roomCount: rooms === AUTO_ROOMS ? null : Math.min(Number(rooms), maxRoomsOf(type)) },
                catalog: createInteriorCatalog(interiorAssets, (asset) => aspects.get(asset.id) ?? null),
                random,
                newId,
            });
            editor.run(interiorCommand(document, result, newId));
            onGenerated({ ...result.report, seed: usedSeed });
            onClose();
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    };

    return (
        <Dialog
            title="Interieur generieren"
            onClose={onClose}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onClose} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={generate} disabled={busy || !building}>
                        {busy ? 'Generiere …' : 'Generieren'}
                    </button>
                </>
            )}
        >
            <p className="mm-hint">
                Das Gebäude füllt die Karte ({formatMeters(document.size.widthM)} × {formatMeters(document.size.heightM)}) bis auf einen
                Rand von 1 m. Der Generator teilt es in Räume mit Wänden, Türen, Fenstern, Böden und Möbeln passend zum Gebäudetyp. Der Eingang liegt
                unten. Ctrl+Z entfernt die ganze Generierung.
            </p>
            {sizeError && <Message>{sizeError}</Message>}
            {existing > 0 && <Message kind="warning">Die Karte hat schon {existing} Elemente. Die generierten Elemente kommen dazu.</Message>}
            {error && <Message>{error}</Message>}
            <div className="mm-form-grid mm-form-grid--two">
                <Field label="Gebäudetyp">
                    <select value={buildingType} onChange={(event) => setBuildingType(event.target.value)}>
                        <option value={RANDOM_TYPE}>Zufällig</option>
                        {BUILDING_TYPES.map((type) => <option key={type.key} value={type.key}>{type.label}</option>)}
                    </select>
                </Field>
                <Field label="Räume" hint={building && buildingType !== RANDOM_TYPE ? `Automatisch: ${autoRoomCount(building, buildingType)}` : undefined}>
                    <select value={rooms} onChange={(event) => setRooms(event.target.value)}>
                        <option value={AUTO_ROOMS}>Nach Grösse</option>
                        {Array.from({ length: roomLimit ?? 6 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count}</option>)}
                    </select>
                </Field>
                <Field label="Startwert" hint="Gleicher Startwert und gleiche Angaben geben denselben Grundriss.">
                    <input type="number" min={0} step={1} placeholder="zufällig" value={seed}
                           onChange={(event) => setSeed(event.target.value)} onKeyDown={(event) => event.stopPropagation()} />
                </Field>
            </div>
        </Dialog>
    );
}
