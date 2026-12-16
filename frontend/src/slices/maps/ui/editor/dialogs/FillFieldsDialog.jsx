import { useState } from 'react';

import { newId } from '../../../framework/newId.js';
import { addElements, batch, deleteElements, moveElementsTo } from '../../../usecase/history.js';
import { DROP_SIDE, layerOfElement } from '../../../usecase/mapDocument.js';
import { elementParts, roundCorners } from '../../../usecase/shapes.js';
import {
    chosenKinds, DEFAULT_FIELD_GAP_M, FIELD_KINDS, fieldKindLabel, fillWithFields, longestEdgeAngle, MAX_FIELD_SIZE_M,
    MIN_FIELD_SIZE_M, suggestedFieldSize,
} from '../../../usecase/generation/fieldFill.js';
import { createRandom, randomSeed } from '../../../usecase/generation/random.js';
import { Dialog, Field, Message, NumberInput } from '../../common/Controls.jsx';

const MAX_GAP_M = 20;
const toggle = (list, value) => (list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]);

/** Outlines of the area as drawn: rounded corners are cut as they look. */
const outlinesOf = (area) => elementParts(area).map((part) => roundCorners(part, true, area.round));

/**
 * Fills the selected area with fields like the generator: size, direction, gap, hedges and kinds. The fields go right
 * above the area into its layer, as one group (they move together, each keeps its look). One step for Ctrl+Z.
 */
export default function FillFieldsDialog({ editor, area, onClose, onFilled }) {
    const [outlines] = useState(() => outlinesOf(area));
    const [cellM, setCellM] = useState(() => suggestedFieldSize(outlines[0]));
    const [angleDeg, setAngleDeg] = useState(() => longestEdgeAngle(outlines[0]));
    const [gapM, setGapM] = useState(DEFAULT_FIELD_GAP_M);
    const [hedge, setHedge] = useState(true);
    const [kinds, setKinds] = useState(() => FIELD_KINDS.map(([id]) => id));
    const [keepOutline, setKeepOutline] = useState(true);
    const [seed, setSeed] = useState('');
    const [error, setError] = useState(null);

    const fill = () => {
        const layer = layerOfElement(editor.document, area.id);
        const fields = fillWithFields(outlines, {
            cellM, angleDeg, gapM, hedge, kinds: chosenKinds(kinds), random: createRandom(seed === '' ? randomSeed() : Number(seed)), newId,
        });
        if (!layer || fields.length === 0) {
            setError('Keine Felder: Das Gebiet ist zu klein für diese Feldgrösse.');
            return;
        }
        const ids = fields.map((field) => field.id);
        editor.run(batch([
            addElements(layer.id, fields),
            moveElementsTo(ids, area.id, DROP_SIDE.FRONT),
            ...(keepOutline ? [] : [deleteElements([area.id])]),
        ], 'Mit Feldern füllen'));
        editor.setSelection(ids);
        onFilled(fields.length);
        onClose();
    };

    return (
        <Dialog
            title="Mit Feldern füllen"
            onClose={onClose}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onClose}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={fill} disabled={kinds.length === 0}>Füllen</button>
                </>
            )}
        >
            <p className="mm-hint">
                Teilt die Fläche in Felder wie der Generator. Die Felder sind eine Gruppe: Ein Klick wählt alle, jedes behält sein Aussehen
                (Alt+Klick wählt ein einzelnes Feld). Ctrl+Z nimmt alles zurück.
            </p>
            {error && <Message>{error}</Message>}
            <div className="mm-form-grid mm-form-grid--two">
                <Field label="Feldgrösse" hint="Seitenlänge eines Feldes">
                    <NumberInput value={cellM} min={MIN_FIELD_SIZE_M} max={MAX_FIELD_SIZE_M} unit="m" onChange={setCellM} />
                </Field>
                <Field label="Richtung" hint="Vorschlag: längste Kante der Fläche">
                    <NumberInput value={angleDeg} min={0} max={179} unit="°" onChange={(value) => setAngleDeg(Math.round(value))} />
                </Field>
                <Field label="Abstand zwischen Feldern">
                    <NumberInput value={gapM} min={0} max={MAX_GAP_M} unit="m" onChange={setGapM} />
                </Field>
                <Field label="Startwert" hint="Gleicher Startwert, gleiche Felder.">
                    <input type="number" min={0} step={1} placeholder="zufällig" value={seed}
                           onChange={(event) => setSeed(event.target.value)} onKeyDown={(event) => event.stopPropagation()} />
                </Field>
            </div>
            <Field label="Feldarten">
                <div className="mm-chips">
                    {FIELD_KINDS.map(([id]) => (
                        <button key={id} type="button" className={`mm-chip ${kinds.includes(id) ? 'is-selected' : ''}`} onClick={() => setKinds(toggle(kinds, id))}>
                            {fieldKindLabel(id)}
                        </button>
                    ))}
                </div>
            </Field>
            <label className="mm-check">
                <input type="checkbox" checked={hedge} onChange={(event) => setHedge(event.target.checked)} />
                Hecken um die Felder
            </label>
            <label className="mm-check">
                <input type="checkbox" checked={keepOutline} onChange={(event) => setKeepOutline(event.target.checked)} />
                Gezeichnete Fläche als Untergrund behalten
            </label>
        </Dialog>
    );
}
