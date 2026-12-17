import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { FONT_SIZES, fontStyleOf, fontsByGroup, formatFontOptions } from './markdownFonts.js';

const DEFAULT_COLOR = '#000000';
const SAMPLE_TEXT = 'Der Drache schläft im Turm';

/**
 * Font, size and color for the selected text. Each font shows a sample in itself (preview), the result shows
 * the selected text. onApply({ font, size, color }) with only the chosen parts.
 */
export default function FontDialog({ selectedText, onApply, onClose }) {
    const [font, setFont] = useState('');
    const [size, setSize] = useState('');
    const [useColor, setUseColor] = useState(false);
    const [color, setColor] = useState(DEFAULT_COLOR);
    const options = { font: font || null, size: size || null, color: useColor ? color : null };
    const hasOption = Boolean(options.font || options.size || options.color);

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton contentClassName="modal-content md-font-dialog">
            <h2>Schrift</h2>
            <fieldset className="md-font-dialog__fonts">
                <legend>Schriftart</legend>
                <label>
                    <input type="radio" name="md-font" checked={font === ''} onChange={() => setFont('')} />
                    unverändert
                </label>
                {fontsByGroup().map(({ group, fonts }) => (
                    <div key={group} className="md-font-dialog__group">
                        <span className="md-font-dialog__group-title">{group}</span>
                        {fonts.map((entry) => (
                            <label key={entry.key}>
                                <input type="radio" name="md-font" checked={font === entry.key} onChange={() => setFont(entry.key)} />
                                <span className="md-font-dialog__name">{entry.label}</span>
                                <span style={{ fontFamily: entry.family }}>{SAMPLE_TEXT}</span>
                            </label>
                        ))}
                    </div>
                ))}
            </fieldset>
            <div className="md-font-dialog__row">
                <label>
                    Grösse
                    <select value={size} onChange={(event) => setSize(event.target.value)}>
                        <option value="">unverändert</option>
                        {FONT_SIZES.map((entry) => <option key={entry} value={entry}>{entry} ×</option>)}
                    </select>
                </label>
                <label>
                    <input type="checkbox" checked={useColor} onChange={(event) => setUseColor(event.target.checked)} />
                    Farbe
                </label>
                <input type="color" value={color} disabled={!useColor} aria-label="Farbe" onChange={(event) => setColor(event.target.value)} />
            </div>
            <p className="md-font-dialog__preview" aria-label="Vorschau">
                <span style={fontStyleOf(options)}>{selectedText || 'Text'}</span>
            </p>
            <p className="md-font-dialog__syntax"><code>{`{${selectedText || 'Text'}}(${formatFontOptions(options)})`}</code></p>
            <div className="md-font-dialog__row">
                <button type="button" disabled={!hasOption} onClick={() => onApply(options)}>Anwenden</button>
                <button type="button" onClick={onClose}>Abbrechen</button>
            </div>
        </Modal>
    );
}
