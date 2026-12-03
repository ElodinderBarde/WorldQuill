import { MARKER_COLORS } from '../adapter/mapMarkerView.js';

/**
 * Color of a marker or zone: one of the fixed colors. allowNone: also "no color" (the theme color of the pin);
 * a zone always has a color.
 */
export default function MapColorPicker({ value, onChange, allowNone = true, label = 'Farbe' }) {
    return (
        <div className="map-colors" role="radiogroup" aria-label={label}>
            {allowNone && (
                <button type="button" role="radio" aria-checked={!value} title="Ohne Farbe (Theme)"
                        className={`map-colors__none${!value ? ' is-selected' : ''}`} onClick={() => onChange(null)}>∅</button>
            )}
            {MARKER_COLORS.map((color) => (
                <button key={color.key} type="button" role="radio" aria-checked={value === color.key} title={color.label}
                        className={value === color.key ? 'is-selected' : ''} style={{ background: color.hex }}
                        onClick={() => onChange(color.key)} />
            ))}
        </div>
    );
}
