import { PATTERN_PRESETS, PATTERNS } from '../../usecase/patterns/backgroundPatterns.js';
import { patternPreviewUrl } from '../../framework/canvas/patternCanvas.js';
import { ColorInput, Field, NumberInput, PercentSlider } from './Controls.jsx';

/** Small square with the rendered pattern. */
export function PatternSwatch({ style, size = 48, title }) {
    return <img className="mm-swatch" src={patternPreviewUrl(style)} width={size} height={size} alt="" title={title} />;
}

const sameStyle = (a, b) => a.pattern === b.pattern && a.base?.toLowerCase() === b.base?.toLowerCase()
    && a.accent?.toLowerCase() === b.accent?.toLowerCase();

/**
 * Choice of a ground pattern: ready-made presets, then the details (pattern, colours, repeat, contrast, patches).
 * onChange(style) fires on every change; onRelease marks the end of a change (one undo step per slider drag).
 */
export default function PatternStyleEditor({ value, onChange, onRelease, compact = false }) {
    const set = (fields, final = true) => {
        onChange({ ...value, ...fields });
        if (final) onRelease?.();
    };
    return (
        <div className={compact ? 'mm-pattern-editor mm-pattern-editor--compact' : 'mm-pattern-editor'}>
            <div className="mm-preset-grid" role="listbox" aria-label="Vorlagen">
                {PATTERN_PRESETS.map((preset) => {
                    const selected = sameStyle(value, preset.style);
                    return (
                        <button
                            key={preset.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className={`mm-preset ${selected ? 'is-selected' : ''}`}
                            onClick={() => set({ ...preset.style })}
                            title={preset.label}
                        >
                            <PatternSwatch style={preset.style} size={compact ? 36 : 56} />
                            {!compact && <span>{preset.label}</span>}
                        </button>
                    );
                })}
            </div>
            <details className="mm-details" open={!compact}>
                <summary>Anpassen</summary>
                <div className={compact ? 'mm-form-grid' : 'mm-form-grid mm-form-grid--two'}>
                    <Field label="Muster">
                        <select value={value.pattern} onChange={(event) => set({ pattern: event.target.value })}>
                            {PATTERNS.map((pattern) => <option key={pattern.id} value={pattern.id}>{pattern.label}</option>)}
                        </select>
                    </Field>
                    <Field label="Grundfarbe">
                        <ColorInput value={value.base.toLowerCase()} onChange={(base) => set({ base })} />
                    </Field>
                    <Field label="Zweitfarbe" hint="Fugen, Streifen, Adern">
                        <ColorInput value={value.accent.toLowerCase()} onChange={(accent) => set({ accent })} />
                    </Field>
                    <Field label="Wiederholung" hint="Nach so vielen Metern wiederholt sich das Muster.">
                        <NumberInput value={value.tileSize} min={0.1} max={500} unit="m" onChange={(tileSize) => set({ tileSize })} />
                    </Field>
                    <Field label="Kontrast">
                        <PercentSlider value={value.contrast} onChange={(contrast) => set({ contrast }, false)} onRelease={onRelease} />
                    </Field>
                    <Field label="Flecken" hint="Grosse helle und dunkle Bereiche. Sie verdecken die Kachelung.">
                        <PercentSlider value={value.patches} onChange={(patches) => set({ patches }, false)} onRelease={onRelease} />
                    </Field>
                </div>
            </details>
        </div>
    );
}
