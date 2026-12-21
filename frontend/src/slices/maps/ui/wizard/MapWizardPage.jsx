import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft, ArrowRight, Building2, Castle, Check, Globe, Hexagon, Home, Mountain, Sofa, Square, Swords, X,
} from 'lucide-react';

import { groupPlaces, placeLabel } from '../../adapter/placeGroups.js';
import { useMapWizard } from '../../usecase/useMapWizard.js';
import { MAP_TYPE } from '../../usecase/mapDocument.js';
import {
    cellCount, MAP_TYPES, MAX_CELL_METERS, MAX_NAME_LENGTH, MAX_SIDE_METERS, MIN_CELL_METERS, MIN_SIDE_METERS,
    pixelSize, WIZARD_STEP, WIZARD_STEPS, DEFAULT_GRID_STYLE,
} from '../../usecase/mapWizard.js';
import { DEFAULT_CELL_METERS, GRID_SHAPE } from '../../usecase/grid.js';
import { formatMeters } from '../../usecase/mapLabels.js';
import { PATTERN_PRESETS } from '../../usecase/patterns/backgroundPatterns.js';
import { ColorInput, Field, Message, NumberInput, PercentSlider } from '../common/Controls.jsx';
import GridPreview from '../common/GridPreview.jsx';
import PatternStyleEditor, { PatternSwatch } from '../common/PatternStyleEditor.jsx';
import '../MapMaker.css';

const TYPE_ICON = { VILLAGE: Home, CITY: Building2, RUIN: Castle, BATTLEMAP: Swords, INTERIOR: Sofa, CAVE: Mountain, WORLD: Globe };

/** Scales for the size step, from a detailed room to a large city. */
const SCALES = [
    { metersPerPixel: 0.02, label: '2 cm pro Pixel', hint: 'Räume, Battlemaps' },
    { metersPerPixel: 0.05, label: '5 cm pro Pixel', hint: 'Grosse Battlemaps' },
    { metersPerPixel: 0.1, label: '10 cm pro Pixel', hint: 'Ruinen, Gehöfte' },
    { metersPerPixel: 0.25, label: '25 cm pro Pixel', hint: 'Dörfer' },
    { metersPerPixel: 0.5, label: '50 cm pro Pixel', hint: 'Städte' },
    { metersPerPixel: 1, label: '1 m pro Pixel', hint: 'Grosse Städte, Umland' },
];

/** Common cell sizes; 1.5 m is the 5-foot square of most rule sets. */
const CELL_PRESETS = [1.5, 3, 5, 10];

/**
 * Wizard "Neue Karte": type, name and place, size, grid, ground, summary. Only after "Karte anlegen" the editor
 * opens. Every step shows a live preview, so the user sees the effect of a choice at once.
 */
export default function MapWizardPage() {
    const navigate = useNavigate();
    const wizard = useMapWizard();
    const { step, stepIndex, errors, warnings } = wizard;
    const isLast = stepIndex === WIZARD_STEPS.length - 1;

    const create = async () => {
        const mapId = await wizard.create();
        if (mapId != null) navigate(`/maps/${mapId}`, { replace: true });
    };

    return (
        <div className="mm-page mm-layout mm-wizard">
            <header className="mm-panel mm-page__header">
                <div className="mm-page__heading">
                    <div>
                        <h1 className="mm-page__title">Neue Karte</h1>
                        <p className="mm-page__lead">Sechs kurze Schritte. Alles lässt sich später im Editor ändern.</p>
                    </div>
                    <button type="button" className="mm-button" onClick={() => navigate('/maps')}>
                        <X size={16} aria-hidden="true" /> Abbrechen
                    </button>
                </div>

                <ol className="mm-steps">
                    {WIZARD_STEPS.map((entry, index) => (
                        <li key={entry.id}>
                            <button
                                type="button"
                                className={`mm-step ${index === stepIndex ? 'is-current' : ''} ${index < stepIndex ? 'is-done' : ''}`}
                                onClick={() => wizard.canOpen(index) && wizard.goTo(index)}
                                disabled={!wizard.canOpen(index)}
                                aria-current={index === stepIndex ? 'step' : undefined}
                            >
                                <span className="mm-step__number">{index < stepIndex ? <Check size={14} /> : index + 1}</span>
                                <span className="mm-step__label">{entry.label}</span>
                            </button>
                        </li>
                    ))}
                </ol>
            </header>

            <div className="mm-wizard__body">
                {step.id === WIZARD_STEP.TYPE && <TypeStep wizard={wizard} />}
                {step.id === WIZARD_STEP.BINDING && <BindingStep wizard={wizard} />}
                {step.id === WIZARD_STEP.SIZE && <SizeStep wizard={wizard} />}
                {step.id === WIZARD_STEP.GRID && <GridStep wizard={wizard} />}
                {step.id === WIZARD_STEP.BACKGROUND && <BackgroundStep wizard={wizard} />}
                {step.id === WIZARD_STEP.SUMMARY && <SummaryStep wizard={wizard} />}
            </div>

            {errors.map((error) => <Message key={error}>{error}</Message>)}
            {warnings.map((warning) => <Message key={warning} kind="warning">{warning}</Message>)}
            <Message>{wizard.error}</Message>

            <footer className="mm-panel mm-wizard__footer">
                <button type="button" className="mm-button" onClick={wizard.back} disabled={stepIndex === 0}>
                    <ArrowLeft size={16} aria-hidden="true" /> Zurück
                </button>
                {isLast ? (
                    <button type="button" className="mm-button mm-button--primary" onClick={create} disabled={!wizard.complete || wizard.saving}>
                        <Check size={16} aria-hidden="true" /> {wizard.saving ? 'Karte wird angelegt …' : 'Karte anlegen und zeichnen'}
                    </button>
                ) : (
                    <button type="button" className="mm-button mm-button--primary" onClick={wizard.next} disabled={errors.length > 0}>
                        Weiter <ArrowRight size={16} aria-hidden="true" />
                    </button>
                )}
            </footer>
        </div>
    );
}

function TypeStep({ wizard }) {
    return (
        <section className="mm-panel">
            <h2 className="mm-section-title">Was für eine Karte zeichnest du?</h2>
            <p className="mm-muted">Der Typ setzt sinnvolle Startwerte für Grösse, Massstab, Raster und Untergrund.</p>
            <div className="mm-type-grid" role="radiogroup">
                {MAP_TYPES.map((type) => {
                    const Icon = TYPE_ICON[type.id] ?? Home;
                    const selected = wizard.choices.type === type.id;
                    return (
                        <button
                            key={type.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            className={`mm-type ${selected ? 'is-selected' : ''}`}
                            onClick={() => wizard.chooseType(type.id)}
                            onDoubleClick={() => {
                                wizard.chooseType(type.id);
                                wizard.next();
                            }}
                        >
                            <Icon size={30} aria-hidden="true" />
                            <span className="mm-type__label">{type.label}</span>
                            <span className="mm-type__hint">{type.hint}</span>
                            <span className="mm-type__size">{formatMeters(type.widthM)} × {formatMeters(type.heightM)}</span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

function BindingStep({ wizard }) {
    const { choices } = wizard;
    return (
        <section className="mm-panel">
            <h2 className="mm-section-title">Name und Ort</h2>
            <div className="mm-form-grid mm-form-grid--wide">
                <Field label="Name der Karte" hint={`${choices.name.length} / ${MAX_NAME_LENGTH} Zeichen`}>
                    <input
                        type="text"
                        value={choices.name}
                        maxLength={MAX_NAME_LENGTH}
                        placeholder="Zum Beispiel: Kaltenbach, Dorfplatz"
                        autoFocus
                        onChange={(event) => wizard.update({ name: event.target.value })}
                        onKeyDown={(event) => event.key === 'Enter' && wizard.next()}
                    />
                </Field>
                <Field label="Welt" hint={choices.type === MAP_TYPE.WORLD
                    ? 'Nach dem Veröffentlichen ist diese Karte die Weltkarte der gewählten Welt.'
                    : 'Optional. Eine Karte kann ohne Welt existieren.'}>
                    <select value={choices.worldId ?? ''} onChange={(event) => wizard.chooseWorld(event.target.value ? Number(event.target.value) : null)}>
                        <option value="">Ohne Welt</option>
                        {wizard.worlds.map((world) => <option key={world.id} value={world.id}>{world.name}</option>)}
                    </select>
                </Field>
                <Field label="Ortschaft" hint="Optional. Die Ortschaft legt die Welt fest.">
                    <select value={choices.placeId ?? ''} onChange={(event) => wizard.choosePlace(event.target.value ? Number(event.target.value) : null)}>
                        <option value="">Ohne Ortschaft</option>
                        {groupPlaces(wizard.places, new Map(wizard.worlds.map((world) => [world.id, world.name])),
                            choices.type === MAP_TYPE.BATTLEMAP ? MAP_TYPE.BATTLEMAP : null).map((group) => (
                            <optgroup key={group.label} label={group.label}>
                                {group.places.map((place) => <option key={place.id} value={place.id}>{placeLabel(place)}</option>)}
                            </optgroup>
                        ))}
                    </select>
                </Field>
            </div>
        </section>
    );
}

/** Right column of a step: the live preview of the choice in its own panel. */
function PreviewPanel({ children }) {
    return (
        <aside className="mm-panel mm-wizard__preview">
            <h2 className="mm-section-title">Vorschau</h2>
            {children}
        </aside>
    );
}

function SizeStep({ wizard }) {
    const { choices } = wizard;
    const pixels = pixelSize(choices);
    const knownScale = SCALES.some((scale) => scale.metersPerPixel === choices.metersPerPixel);
    return (
        <div className="mm-wizard__split">
            <section className="mm-panel">
                <h2 className="mm-section-title">Grösse und Massstab</h2>
                <div className="mm-form-grid">
                    <Field label="Breite">
                        <NumberInput value={choices.widthM} min={MIN_SIDE_METERS} max={MAX_SIDE_METERS} unit="m" onChange={(widthM) => wizard.update({ widthM })} />
                    </Field>
                    <Field label="Höhe">
                        <NumberInput value={choices.heightM} min={MIN_SIDE_METERS} max={MAX_SIDE_METERS} unit="m" onChange={(heightM) => wizard.update({ heightM })} />
                    </Field>
                    <Field label="Massstab" hint="Wie viel Gelände ein Pixel bei Zoom 100 % zeigt. Wichtig für den Bild-Export.">
                        <select
                            value={knownScale ? choices.metersPerPixel : ''}
                            onChange={(event) => event.target.value && wizard.update({ metersPerPixel: Number(event.target.value) })}
                        >
                            {!knownScale && <option value="">{formatMeters(choices.metersPerPixel)} pro Pixel</option>}
                            {SCALES.map((scale) => <option key={scale.metersPerPixel} value={scale.metersPerPixel}>{scale.label} ({scale.hint})</option>)}
                        </select>
                    </Field>
                </div>
                <p className="mm-muted">Bei Zoom 100 %: {pixels.width} × {pixels.height} Pixel.</p>
            </section>
            <PreviewPanel>
                <SizeSketch widthM={choices.widthM} heightM={choices.heightM} />
            </PreviewPanel>
        </div>
    );
}

/** Rectangle in the ratio of the map with the side lengths, plus a person (1.8 m) as reference on small maps. */
function SizeSketch({ widthM, heightM }) {
    const maxSide = 240;
    const ratio = Math.max(widthM, heightM) > 0 ? maxSide / Math.max(widthM, heightM) : 1;
    const w = Math.max(20, widthM * ratio);
    const h = Math.max(20, heightM * ratio);
    return (
        <figure className="mm-size-sketch" aria-label="Seitenverhältnis der Karte">
            <div className="mm-size-sketch__box" style={{ width: w, height: h }}>
                <span className="mm-size-sketch__width">{formatMeters(widthM)}</span>
                <span className="mm-size-sketch__height">{formatMeters(heightM)}</span>
            </div>
        </figure>
    );
}

function GridStep({ wizard }) {
    const { choices } = wizard;
    const grid = choices.grid;
    const setGrid = (fields) => wizard.update({ grid: { ...grid, ...fields } });
    const chooseShape = (shape) => wizard.update({
        grid: shape ? { shape, cellM: grid?.cellM ?? DEFAULT_CELL_METERS, color: grid?.color ?? DEFAULT_GRID_STYLE.color, opacity: grid?.opacity ?? DEFAULT_GRID_STYLE.opacity } : null,
    });
    const cells = cellCount(choices);
    return (
        <div className="mm-wizard__split">
            <section className="mm-panel">
                <h2 className="mm-section-title">Raster</h2>
                <p className="mm-muted">Das Raster ist eine eigene Ebene. Stempel und Pfade rasten daran ein. Du kannst es später ein- und ausblenden.</p>
                <div className="mm-segmented" role="radiogroup" aria-label="Rasterform">
                    <button type="button" role="radio" aria-checked={!grid} className={!grid ? 'is-selected' : ''} onClick={() => chooseShape(null)}>
                        <X size={16} aria-hidden="true" /> Kein Raster
                    </button>
                    <button type="button" role="radio" aria-checked={grid?.shape === GRID_SHAPE.SQUARE} className={grid?.shape === GRID_SHAPE.SQUARE ? 'is-selected' : ''} onClick={() => chooseShape(GRID_SHAPE.SQUARE)}>
                        <Square size={16} aria-hidden="true" /> Quadrate
                    </button>
                    <button type="button" role="radio" aria-checked={grid?.shape === GRID_SHAPE.HEX} className={grid?.shape === GRID_SHAPE.HEX ? 'is-selected' : ''} onClick={() => chooseShape(GRID_SHAPE.HEX)}>
                        <Hexagon size={16} aria-hidden="true" /> Sechsecke
                    </button>
                </div>
                {grid && (
                    <div className="mm-form-grid">
                        <Field label="Feldgrösse" hint={grid.shape === GRID_SHAPE.HEX ? 'Abstand gegenüberliegender Seiten' : 'Kantenlänge eines Feldes'}>
                            <NumberInput value={grid.cellM} min={MIN_CELL_METERS} max={MAX_CELL_METERS} unit="m" onChange={(cellM) => setGrid({ cellM })} />
                        </Field>
                        <div className="mm-chips">
                            {CELL_PRESETS.map((cellM) => (
                                <button key={cellM} type="button" className={`mm-chip ${grid.cellM === cellM ? 'is-selected' : ''}`} onClick={() => setGrid({ cellM })}>
                                    {formatMeters(cellM)}{cellM === DEFAULT_CELL_METERS ? ' (5 ft)' : ''}
                                </button>
                            ))}
                        </div>
                        <Field label="Linienfarbe">
                            <ColorInput value={grid.color} onChange={(color) => setGrid({ color })} />
                        </Field>
                        <Field label="Deckkraft">
                            <PercentSlider value={grid.opacity} onChange={(opacity) => setGrid({ opacity })} min={0.05} />
                        </Field>
                    </div>
                )}
                {cells && <p className="mm-muted">{cells.columns} × {cells.rows} Felder.</p>}
            </section>
            <PreviewPanel>
                <GridPreview grid={grid} background={choices.background} />
            </PreviewPanel>
        </div>
    );
}

function BackgroundStep({ wizard }) {
    const { choices } = wizard;
    return (
        <div className="mm-wizard__split mm-wizard__split--wide-left">
            <section className="mm-panel">
                <h2 className="mm-section-title">Untergrund</h2>
                <p className="mm-muted">Der Untergrund füllt die ganze Karte. Flächen mit anderem Boden zeichnest du später mit dem Flächenwerkzeug.</p>
                <PatternStyleEditor value={choices.background} onChange={(background) => wizard.update({ background, backgroundPresetId: null })} />
            </section>
            <PreviewPanel>
                <GridPreview grid={choices.grid} background={choices.background} viewMeters={Math.min(choices.widthM, 24)} />
            </PreviewPanel>
        </div>
    );
}

function SummaryStep({ wizard }) {
    const { choices } = wizard;
    const type = MAP_TYPES.find((entry) => entry.id === choices.type);
    const world = wizard.worlds.find((entry) => entry.id === choices.worldId);
    const place = wizard.places.find((entry) => entry.id === choices.placeId);
    const preset = PATTERN_PRESETS.find((entry) => entry.style.pattern === choices.background.pattern
        && entry.style.base.toLowerCase() === choices.background.base.toLowerCase());
    const rows = [
        ['Kartentyp', type?.label, 0],
        ['Name', choices.name, 1],
        ['Ort', [place?.name, world?.name].filter(Boolean).join(' · ') || 'Ohne Bindung', 1],
        ['Grösse', `${formatMeters(choices.widthM)} × ${formatMeters(choices.heightM)} (${formatMeters(choices.metersPerPixel)} pro Pixel)`, 2],
        ['Raster', choices.grid ? `${choices.grid.shape === GRID_SHAPE.HEX ? 'Sechsecke' : 'Quadrate'} zu ${formatMeters(choices.grid.cellM)}` : 'Kein Raster', 3],
        ['Untergrund', preset?.label ?? 'Eigenes Muster', 4],
    ];
    return (
        <div className="mm-wizard__split">
            <section className="mm-panel">
                <h2 className="mm-section-title">Übersicht</h2>
                <p className="mm-muted">Die Karte startet als Entwurf und speichert automatisch. Live wird sie erst, wenn du sie veröffentlichst.</p>
                <dl className="mm-summary">
                    {rows.map(([label, value, stepIndex]) => (
                        <div key={label} className="mm-summary__row">
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                            <button type="button" className="mm-link" onClick={() => wizard.goTo(stepIndex)}>Ändern</button>
                        </div>
                    ))}
                </dl>
            </section>
            <PreviewPanel>
                <div className="mm-summary__preview">
                    <PatternSwatch style={choices.background} size={64} />
                    <GridPreview grid={choices.grid} background={choices.background} />
                </div>
            </PreviewPanel>
        </div>
    );
}
