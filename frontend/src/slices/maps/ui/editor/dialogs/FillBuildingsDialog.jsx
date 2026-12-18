import { useMemo, useState } from 'react';

import { loadAspects } from '../../../framework/canvas/assetAspects.js';
import { newId } from '../../../framework/newId.js';
import { createAssetCatalog, ROLE } from '../../../usecase/generation/assetRoles.js';
import {
    BUILDING_DENSITY, BUILDING_DENSITY_LABEL, DEFAULT_BUILDING_DENSITY, DEFAULT_BUILDING_GAP_M, fillWithBuildings, MAX_BUILDING_GAP_M,
} from '../../../usecase/generation/buildingFill.js';
import { longestEdgeAngle } from '../../../usecase/generation/fieldFill.js';
import { createRandom, randomSeed } from '../../../usecase/generation/random.js';
import { addElements, batch, moveElementsTo } from '../../../usecase/history.js';
import { DROP_SIDE, layerOfElement } from '../../../usecase/mapDocument.js';
import { elementParts, roundCorners } from '../../../usecase/shapes.js';
import { DEFAULT_STYLE } from '../../../usecase/useAssetLibrary.js';
import { Dialog, Field, Message, NumberInput } from '../../common/Controls.jsx';

const HOUSE_ROLES = [[ROLE.HOUSE, 'Wohnhäuser'], [ROLE.ROW_HOUSE, 'Reihenhäuser'], [ROLE.TOWN_HOUSE, 'Stadthäuser'], [ROLE.FARM, 'Höfe']];

/** Outlines of the area as drawn: rounded corners are cut as they look. */
const outlinesOf = (area) => elementParts(area).map((part) => roundCorners(part, true, area.round));

/**
 * Fills the selected area with house stamps of the generator (style, kind, direction, gap, density). The houses go
 * right above the area into its layer, as one group. One step for Ctrl+Z. Buildings with a purpose (tavern, smithy)
 * are not placed: set them by hand or with the settlement generator.
 */
export default function FillBuildingsDialog({ editor, area, library, mapType, onClose, onFilled }) {
    const [outlines] = useState(() => outlinesOf(area));
    const styles = useMemo(
        () => [...new Set(library.assets.filter((asset) => asset.section === 'BUILDING').map((asset) => asset.style))],
        [library.assets],
    );
    const [style, setStyle] = useState(DEFAULT_STYLE);
    const [role, setRole] = useState(ROLE.HOUSE);
    const [angleDeg, setAngleDeg] = useState(() => longestEdgeAngle(outlines[0]));
    const [gapM, setGapM] = useState(DEFAULT_BUILDING_GAP_M);
    const [density, setDensity] = useState(DEFAULT_BUILDING_DENSITY);
    const [seed, setSeed] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const fill = async () => {
        setBusy(true);
        setError(null);
        const catalog = createAssetCatalog(library.assets, style, mapType);
        const aspects = await loadAspects(catalog.candidates());
        const layer = layerOfElement(editor.document, area.id);
        const houses = fillWithBuildings(outlines, {
            pickHouse: (random) => catalog.role(role, random),
            aspectOf: (asset) => aspects.get(asset.id) ?? null,
            angleDeg, gapM, density, random: createRandom(seed === '' ? randomSeed() : Number(seed)), newId,
        });
        setBusy(false);
        if (!layer || houses.length === 0) {
            setError(catalog.hasRole(role)
                ? 'Keine Gebäude: Die Fläche ist zu klein für diese Häuser.'
                : 'Die Bibliothek hat für diesen Stil keine passenden Gebäude.');
            return;
        }
        const ids = houses.map((house) => house.id);
        editor.run(batch([addElements(layer.id, houses), moveElementsTo(ids, area.id, DROP_SIDE.FRONT)], 'Mit Gebäuden füllen'));
        editor.setSelection(ids);
        onFilled(houses.length);
        onClose();
    };

    return (
        <Dialog
            title="Mit Gebäuden füllen"
            onClose={onClose}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onClose}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={fill} disabled={busy}>{busy ? 'Füllt …' : 'Füllen'}</button>
                </>
            )}
        >
            <p className="mm-hint">
                Setzt Häuser des Generators in Reihen dicht nebeneinander in die Fläche, mit dem Abstand zwischen den Häusern. Die Häuser sind eine Gruppe (Alt+Klick wählt ein einzelnes Haus).
                Gebäude mit Zweck wie Taverne oder Schmiede setzt du von Hand. Ctrl+Z nimmt alles zurück.
            </p>
            {error && <Message>{error}</Message>}
            <div className="mm-form-grid mm-form-grid--two">
                <Field label="Stil">
                    <select value={style} onChange={(event) => setStyle(event.target.value)}>
                        {[DEFAULT_STYLE, ...styles.filter((entry) => entry !== DEFAULT_STYLE)].map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                    </select>
                </Field>
                <Field label="Gebäudeart">
                    <select value={role} onChange={(event) => setRole(event.target.value)}>
                        {HOUSE_ROLES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                </Field>
                <Field label="Richtung der Reihen" hint="Vorschlag: längste Kante der Fläche">
                    <NumberInput value={angleDeg} min={0} max={179} unit="°" onChange={(value) => setAngleDeg(Math.round(value))} />
                </Field>
                <Field label="Abstand zwischen Häusern">
                    <NumberInput value={gapM} min={0} max={MAX_BUILDING_GAP_M} unit="m" onChange={setGapM} />
                </Field>
                <Field label="Dichte" hint="Dicht: jeder freie Platz; Normal und Locker lassen Plätze leer.">
                    <select value={density} onChange={(event) => setDensity(event.target.value)}>
                        {Object.values(BUILDING_DENSITY).map((id) => <option key={id} value={id}>{BUILDING_DENSITY_LABEL[id]}</option>)}
                    </select>
                </Field>
                <Field label="Startwert" hint="Gleicher Startwert, gleiche Häuser.">
                    <input type="number" min={0} step={1} placeholder="zufällig" value={seed}
                           onChange={(event) => setSeed(event.target.value)} onKeyDown={(event) => event.stopPropagation()} />
                </Field>
            </div>
        </Dialog>
    );
}
