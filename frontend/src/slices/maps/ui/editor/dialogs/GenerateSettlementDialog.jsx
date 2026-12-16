import { useMemo, useState } from 'react';

import { planSettlement } from '@/slices/settlement/framework/api/settlementGateway.js';
import { newId } from '../../../framework/newId.js';
import { assetImage } from '../../../framework/canvas/assetImages.js';
import { createAssetCatalog } from '../../../usecase/generation/assetRoles.js';
import { createRandom, randomSeed } from '../../../usecase/generation/random.js';
import { settlementCommand } from '../../../usecase/generation/settlementCommand.js';
import { generateSettlement } from '../../../usecase/generation/settlementGenerator.js';
import { NO_SETTLEMENT_RULES, settlementRulesOf } from '../../../usecase/generation/settlementRules.js';
import {
    DENSITIES, emptySettlementChoices, MAX_GATES, MIN_GATES, resolveSettlementChoices, RIVER_COURSES, settlementChoiceErrors, SETTLEMENT_SHAPES,
    SETTLEMENT_TYPES, TERRAIN_FEATURE, TERRAIN_FEATURES,
} from '../../../usecase/generation/settlementOptions.js';
import { elementCount } from '../../../usecase/mapDocument.js';
import { formatMeters } from '../../../usecase/mapLabels.js';
import { DEFAULT_STYLE } from '../../../usecase/useAssetLibrary.js';
import { Dialog, Field, Message } from '../../common/Controls.jsx';

/**
 * Settlement rules of the place for the generation (test run of the rules, saves nothing). A map without place and a
 * ruin (no shops) need no rules; the seed of the map does not matter, the generator uses only the fixed names.
 */
async function rulesOfPlace(placeId, mapType) {
    if (!placeId || mapType === 'RUIN') return NO_SETTLEMENT_RULES;
    return settlementRulesOf(await planSettlement(placeId, mapType, null));
}

/** Choice of the wall: a select knows only strings, the choice is null (random), true or false. */
const WALL_OPTIONS = { RANDOM: { label: 'Zufällig', walled: null }, YES: { label: 'Ja', walled: true }, NO: { label: 'Nein', walled: false } };
const WALL_OPTION_OF = new Map(Object.entries(WALL_OPTIONS).map(([id, option]) => [option.walled, id]));

/**
 * Decision window of the settlement generation. Every empty field is random. The result goes into the map once;
 * afterwards the user changes it by hand (Ctrl+Z removes the whole generation).
 */
export default function GenerateSettlementDialog({ editor, library, onClose, onGenerated }) {
    const { document, map } = editor;
    const [choices, setChoices] = useState(() => emptySettlementChoices(map?.type));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const set = (fields) => setChoices((current) => ({ ...current, ...fields }));
    const styles = useMemo(
        () => [...new Set(library.assets.filter((asset) => asset.section === 'BUILDING').map((asset) => asset.style))],
        [library.assets],
    );
    const existing = elementCount(document);
    const errors = settlementChoiceErrors(choices);

    const generate = async () => {
        setBusy(true);
        setError(null);
        try {
            const seed = choices.seed ?? randomSeed();
            const random = createRandom(seed);
            const resolved = resolveSettlementChoices(choices, random);
            const settlementRules = await rulesOfPlace(map?.placeId, resolved.mapType);
            const catalog = createAssetCatalog(library.assets, resolved.style, resolved.mapType);
            const aspects = await loadAspects(catalog.candidates());
            const result = generateSettlement({
                widthM: document.size.widthM,
                heightM: document.size.heightM,
                choices: { ...resolved, settlementRules },
                catalog,
                aspectOf: (asset) => aspects.get(asset.id) ?? null,
                random,
                newId,
            });
            editor.run(settlementCommand(document, result, newId));
            onGenerated({ ...result.report, seed });
            onClose();
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    };

    return (
        <Dialog
            title="Ortschaft generieren"
            onClose={onClose}
            wide
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onClose} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={generate} disabled={busy || errors.length > 0}>
                        {busy ? 'Generiere …' : 'Generieren'}
                    </button>
                </>
            )}
        >
            <p className="mm-hint">
                Leere Felder wählt der Generator zufällig. Er generiert einmal in die Karte ({formatMeters(document.size.widthM)} × {formatMeters(document.size.heightM)});
                danach änderst du alles von Hand. Ctrl+Z entfernt die ganze Generierung.
            </p>
            {existing > 0 && <Message kind="warning">Die Karte hat schon {existing} Elemente. Die generierten Elemente kommen dazu.</Message>}
            {map?.placeId && (
                <p className="mm-hint">
                    Es gelten die Siedlungsregeln für «{map.placeName}»: Geforderte Shops baut der Generator zuerst, verbotene
                    Ladentypen lässt er weg. Feste Namen der Regeln stehen am Stempel und gelten beim Veröffentlichen.
                </p>
            )}
            <div className="mm-form-grid mm-form-grid--two">
                <Field label="Ortschaft">
                    <select value={choices.mapType ?? ''} onChange={(event) => set({ mapType: event.target.value || null })}>
                        <option value="">Zufällig</option>
                        {SETTLEMENT_TYPES.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
                    </select>
                </Field>
                <Field label="Stil der Stempel" hint="Fehlt ein Stempel in diesem Stil, nimmt der Generator einen anderen Stil.">
                    <select value={choices.style} onChange={(event) => set({ style: event.target.value })}>
                        {[DEFAULT_STYLE, ...styles.filter((style) => style !== DEFAULT_STYLE)].map((style) => <option key={style} value={style}>{style}</option>)}
                    </select>
                </Field>
                <Field label="Einwohner">
                    <OptionalNumber value={choices.population} onChange={(population) => set({ population })} />
                </Field>
                <Field label="Einwohner je Zweckgebäude" hint="Zweckgebäude: Taverne, Schmiede, Rathaus usw. Wohnhäuser und Lagerhäuser zählen nicht.">
                    <OptionalNumber value={choices.inhabitantsPerPurpose} onChange={(inhabitantsPerPurpose) => set({ inhabitantsPerPurpose })} />
                </Field>
                <Field label="Dichte" hint="Abstand der Häuser zueinander und zur Strasse.">
                    <select value={choices.density ?? ''} onChange={(event) => set({ density: event.target.value || null })}>
                        <option value="">Zufällig</option>
                        {DENSITIES.map((density) => <option key={density.id} value={density.id}>{density.label}</option>)}
                    </select>
                </Field>
                <Field label="Stadtmauer" hint="Ring um den Kern. Ein Dorf hat ohne Wahl keine Mauer.">
                    <select value={WALL_OPTION_OF.get(choices.walled)} onChange={(event) => set({ walled: WALL_OPTIONS[event.target.value].walled })}>
                        {Object.entries(WALL_OPTIONS).map(([id, option]) => <option key={id} value={id}>{option.label}</option>)}
                    </select>
                </Field>
                <Field label="Form" hint="Grundform des Strassennetzes. Eine Ringstrasse entsteht nur bei runder Form und nur mit einer Wahrscheinlichkeit.">
                    <select value={choices.shape ?? ''} onChange={(event) => set({ shape: event.target.value || null })}>
                        <option value="">Zufällig</option>
                        {SETTLEMENT_SHAPES.map((shape) => <option key={shape.id} value={shape.id}>{shape.label}</option>)}
                    </select>
                </Field>
                {choices.walled !== false && (
                    <Field label="Tore" hint={`${MIN_GATES} bis ${MAX_GATES}. Jede Hauptstrasse führt durch ein Tor; andere Strassen enden an der Mauer.`}>
                        <OptionalNumber value={choices.gates} onChange={(gates) => set({ gates })} />
                    </Field>
                )}
            </div>
            <Field label="Gelände">
                <label className="mm-check">
                    <input type="checkbox" checked={choices.terrain === null} onChange={(event) => set({ terrain: event.target.checked ? null : [] })} />
                    Zufällig
                </label>
                {choices.terrain !== null && (
                    <div className="mm-check-row">
                        {TERRAIN_FEATURES.map((feature) => (
                            <label key={feature.id} className="mm-check">
                                <input
                                    type="checkbox"
                                    checked={choices.terrain.includes(feature.id)}
                                    onChange={(event) => set({
                                        terrain: event.target.checked ? [...choices.terrain, feature.id] : choices.terrain.filter((id) => id !== feature.id),
                                    })}
                                />
                                {feature.label}
                            </label>
                        ))}
                    </div>
                )}
            </Field>
            {(choices.terrain === null || choices.terrain.includes(TERRAIN_FEATURE.RIVER)) && (
                <Field label="Flusslauf" hint="Gilt nur, wenn die Ortschaft einen Fluss hat. Der Fluss lässt den Hauptplatz frei; Strassen queren ihn auf Brücken.">
                    <select value={choices.riverCourse ?? ''} onChange={(event) => set({ riverCourse: event.target.value || null })}>
                        <option value="">Zufällig</option>
                        {RIVER_COURSES.map((course) => <option key={course.id} value={course.id}>{course.label}</option>)}
                    </select>
                </Field>
            )}
            <Field label="Startwert" hint="Gleicher Startwert und gleiche Angaben geben die gleiche Ortschaft.">
                <OptionalNumber value={choices.seed} onChange={(seed) => set({ seed })} />
            </Field>
            {errors.map((text) => <Message key={text}>{text}</Message>)}
            {error && <Message>{error}</Message>}
        </Dialog>
    );
}

/** Whole number or empty (= random). */
function OptionalNumber({ value, onChange }) {
    return (
        <input
            type="number"
            min={0}
            step={1}
            placeholder="zufällig"
            value={value ?? ''}
            onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
            onKeyDown={(event) => event.stopPropagation()}
        />
    );
}

/** Aspect ratio of each stamp picture; a picture that does not load falls back to the footprint. */
async function loadAspects(assets) {
    const results = await Promise.allSettled(assets.map((asset) => assetImage(asset)));
    const aspects = new Map();
    results.forEach((result, index) => {
        if (result.status !== 'fulfilled') return;
        const image = result.value;
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;
        if (width > 0 && height > 0) aspects.set(assets[index].id, width / height);
    });
    return aspects;
}
