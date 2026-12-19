import { useRef, useState } from 'react';
import { useTheme } from './themeContext.js';
import { THEME_GROUPS, TOKEN_TYPE } from './themeTokens.js';
import { ACCEPTED_BACKGROUND_TYPES, MAX_BACKGROUND_FILE_BYTES, exportTheme, fromSavedValues, parseThemeFile } from './themeStore.js';
import { useSavedThemes } from './useSavedThemes.js';
import { useStandardThemes } from './useStandardThemes.js';
import { themesByMode } from './themeModes.js';
import './ThemeSettingsPanel.css';

const BYTES_PER_MEGABYTE = 1024 * 1024;
const EXPORT_FILE_NAME = 'theme.json';
const PRESET_PREFIX = 'preset:';
const SAVED_PREFIX = 'saved:';

/** Choice of the ready-made (standard, split into dark and light) and the own themes; own ones can be deleted. */
function ThemeChoice({ standardThemes, savedThemes, chosen, onChoose }) {
    const { dark, light } = themesByMode(standardThemes);
    const presetOption = (preset) => <option key={preset.id} value={PRESET_PREFIX + preset.id}>{preset.name}</option>;
    return (
        <select value={chosen} onChange={(event) => onChoose(event.target.value)} aria-label="Theme wählen">
            <option value="">Theme wählen …</option>
            {dark.length > 0 && <optgroup label="Vorlagen: Dark">{dark.map(presetOption)}</optgroup>}
            {light.length > 0 && <optgroup label="Vorlagen: Light">{light.map(presetOption)}</optgroup>}
            <optgroup label="Eigene">
                {savedThemes.length === 0 && <option disabled value="">(noch keine – unten speichern)</option>}
                {savedThemes.map((saved) => <option key={saved.id} value={SAVED_PREFIX + saved.id}>{saved.name}</option>)}
            </optgroup>
        </select>
    );
}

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
    const [chosen, setChosen] = useState('');
    const savedThemes = useSavedThemes();
    const standardThemes = useStandardThemes();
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

    const choose = (value) => {
        setChosen(value);
        if (value.startsWith(PRESET_PREFIX)) {
            const preset = standardThemes.find((candidate) => PRESET_PREFIX + candidate.id === value);
            if (preset) applyValues(preset.values);
        } else if (value.startsWith(SAVED_PREFIX)) {
            const saved = savedThemes.themes.find((candidate) => SAVED_PREFIX + candidate.id === value);
            if (saved) applyValues(fromSavedValues(saved.values));
        }
    };
    const chosenSaved = savedThemes.themes.find((candidate) => SAVED_PREFIX + candidate.id === chosen) ?? null;

    const saveAs = async () => {
        const name = window.prompt('Name des eigenen Themes (gleicher Name ersetzt es):', chosenSaved?.name ?? '')?.trim();
        if (!name) return;
        const saved = await savedThemes.save(name, theme);
        if (saved) setChosen(SAVED_PREFIX + saved.id);
    };

    return (
        <aside className="theme-panel" role="dialog" aria-label="Theme-Einstellungen">
            <header className="theme-panel-header">
                <h2>Theme</h2>
                <button type="button" onClick={onClose} aria-label="Schliessen">✕</button>
            </header>

            <section className="theme-choice">
                <h3>Vorlage</h3>
                <ThemeChoice standardThemes={standardThemes} savedThemes={savedThemes.themes} chosen={chosen} onChoose={choose} />
                <div className="theme-actions">
                    <button type="button" onClick={saveAs} title="Aktuelle Einstellungen als eigenes Theme speichern">Speichern …</button>
                    {chosenSaved && <button type="button" onClick={() => savedThemes.remove(chosenSaved).then(() => setChosen(''))}>Löschen</button>}
                </div>
                {savedThemes.message && <p className="theme-message">{savedThemes.message}</p>}
            </section>

            {THEME_GROUPS.map((group, index) => (
                <details key={group.title} className="theme-group" open={index === 0}>
                    <summary>{group.title}</summary>
                    {group.tokens.map((token) => {
                        const Field = FIELDS[token.type];
                        return (
                            <div key={token.key} className="theme-field-block">
                                <label className="theme-field">
                                    <span>{token.label}</span>
                                    <Field token={token} value={theme[token.key]} onChange={setToken} onError={setMessage} />
                                </label>
                                {token.hint && <small className="theme-hint">{token.hint}</small>}
                            </div>
                        );
                    })}
                </details>
            ))}

            <section className="theme-actions">
                <button type="button" onClick={() => { reset(); setChosen(''); }}>Zurücksetzen</button>
                <button type="button" onClick={download}>Exportieren</button>
                <button type="button" onClick={() => importInput.current?.click()}>Importieren</button>
                <input ref={importInput} type="file" accept="application/json" hidden onChange={upload} />
            </section>

            {storageFull && <p className="theme-warning">Der Browser-Speicher ist voll: das Hintergrundbild gilt nur bis zum Neuladen. Ein kleineres Bild (WebP) verwenden.</p>}
            {message && <p className="theme-message">{message}</p>}
        </aside>
    );
}
