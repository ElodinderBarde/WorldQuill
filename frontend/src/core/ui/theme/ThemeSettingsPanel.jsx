import { useRef, useState } from 'react';
import { useTheme } from './themeContext.js';
import { THEME_GROUPS, THEME_PRESETS, TOKEN_TYPE } from './themeTokens.js';
import { ACCEPTED_BACKGROUND_TYPES, MAX_BACKGROUND_FILE_BYTES, exportTheme, parseThemeFile } from './themeStore.js';
import './ThemeSettingsPanel.css';

const BYTES_PER_MEGABYTE = 1024 * 1024;
const EXPORT_FILE_NAME = 'theme.json';

function readFile(file, readAs) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        if (readAs === 'dataUrl') reader.readAsDataURL(file);
        else reader.readAsText(file);
    });
}

function ColorField({ token, value, onChange }) {
    return <input type="color" value={value} onChange={(event) => onChange(token.key, event.target.value)} />;
}

function RangeField({ token, value, onChange }) {
    const number = Number.parseFloat(value);
    return (
        <span className="theme-range">
            <input
                type="range"
                min={token.min}
                max={token.max}
                step={token.step}
                value={Number.isNaN(number) ? token.min : number}
                onChange={(event) => onChange(token.key, `${event.target.value}${token.unit ?? ''}`)}
            />
            <output>{value}</output>
        </span>
    );
}

function SelectField({ token, value, onChange }) {
    return (
        <select value={value} onChange={(event) => onChange(token.key, event.target.value)}>
            {token.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
    );
}

function ImageField({ token, value, onChange, onError }) {
    const isDataUrl = value?.startsWith('data:');
    const selectFile = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        if (file.size > MAX_BACKGROUND_FILE_BYTES) {
            onError(`Das Bild ist zu gross (max. ${MAX_BACKGROUND_FILE_BYTES / BYTES_PER_MEGABYTE} MB). Tipp: als WebP speichern.`);
            return;
        }
        onChange(token.key, await readFile(file, 'dataUrl'));
    };

    return (
        <span className="theme-image">
            <input type="file" accept={ACCEPTED_BACKGROUND_TYPES} onChange={selectFile} />
            <input
                type="text"
                placeholder="oder Pfad/URL, z. B. /media/hintergrund.webp"
                value={isDataUrl || value === 'none' ? '' : value}
                onChange={(event) => onChange(token.key, event.target.value.trim() || 'none')}
            />
            {value !== 'none' && <button type="button" onClick={() => onChange(token.key, 'none')}>Bild entfernen</button>}
            {isDataUrl && <small>Hochgeladenes Bild</small>}
        </span>
    );
}

const FIELDS = {
    [TOKEN_TYPE.COLOR]: ColorField,
    [TOKEN_TYPE.RANGE]: RangeField,
    [TOKEN_TYPE.SELECT]: SelectField,
    [TOKEN_TYPE.IMAGE]: ImageField,
};

/** Side panel with all theme settings. Every change is visible at once on the page behind it. */
export default function ThemeSettingsPanel({ onClose }) {
    const { theme, setToken, applyValues, reset, storageFull } = useTheme();
    const [message, setMessage] = useState('');
    const importInput = useRef(null);

    const download = () => {
        const url = URL.createObjectURL(new Blob([exportTheme(theme)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = EXPORT_FILE_NAME;
        link.click();
        URL.revokeObjectURL(url);
    };

    const upload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        try {
            applyValues(parseThemeFile(await readFile(file, 'text')));
            setMessage('Theme geladen.');
        } catch {
            setMessage('Die Datei ist kein gültiges Theme.');
        }
    };

    return (
        <aside className="theme-panel" role="dialog" aria-label="Theme-Einstellungen">
            <header className="theme-panel-header">
                <h2>Theme</h2>
                <button type="button" onClick={onClose} aria-label="Schliessen">✕</button>
            </header>

            <section>
                <h3>Vorlagen</h3>
                <div className="theme-presets">
                    {THEME_PRESETS.map((preset) => (
                        <button key={preset.name} type="button" onClick={() => applyValues(preset.values)}>{preset.name}</button>
                    ))}
                </div>
            </section>

            {THEME_GROUPS.map((group) => (
                <section key={group.title}>
                    <h3>{group.title}</h3>
                    {group.tokens.map((token) => {
                        const Field = FIELDS[token.type];
                        return (
                            <label key={token.key} className="theme-field">
                                <span>{token.label}</span>
                                <Field token={token} value={theme[token.key]} onChange={setToken} onError={setMessage} />
                            </label>
                        );
                    })}
                </section>
            ))}

            <section className="theme-actions">
                <button type="button" onClick={reset}>Zurücksetzen</button>
                <button type="button" onClick={download}>Exportieren</button>
                <button type="button" onClick={() => importInput.current?.click()}>Importieren</button>
                <input ref={importInput} type="file" accept="application/json" hidden onChange={upload} />
            </section>

            {storageFull && <p className="theme-warning">Der Browser-Speicher ist voll: das Hintergrundbild gilt nur bis zum Neuladen. Ein kleineres Bild (WebP) verwenden.</p>}
            {message && <p className="theme-message">{message}</p>}
        </aside>
    );
}
