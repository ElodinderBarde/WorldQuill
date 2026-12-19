import { useState } from 'react';

import { brushServices, pictureToTip, tipPreviewUrl, tipToPngBlob } from '../../../framework/brushDecoding.js';
import { ACCEPTED_EXTENSIONS, BRUSH_FORMATS, readBrushFile } from '../../../usecase/brushes/brushImport.js';
import { isEmptyMask } from '../../../usecase/brushes/brushTip.js';
import { Dialog, Message } from '../../common/Controls.jsx';

const DEFAULT_SPACING = 0.25;
const MIN_SPACING = 0.02;
const MAX_SPACING = 5;
const MAX_NAME_LENGTH = 80;

/**
 * Import of brushes from drawing tools. The file is read in the browser; every tip appears with a preview and an
 * editable name (Procreate and some ABR files have no usable names). Chosen tips are uploaded as PNG brush assets.
 */
export default function BrushImportDialog({ library, onClose, onImported }) {
    const [entries, setEntries] = useState([]);
    const [notes, setNotes] = useState([]);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(0);

    const read = async (file) => {
        if (!file) return;
        setBusy(true);
        setError(null);
        setEntries([]);
        try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            const result = await readBrushFile(file.name, bytes, brushServices);
            const fromPictures = await Promise.all(result.pictures.map(pictureToTip));
            const tips = [...result.tips, ...fromPictures].filter((tip) => !isEmptyMask(tip.mask));
            if (tips.length === 0) throw new Error('Die Datei enthält keine sichtbare Pinselspitze.');
            setNotes(result.notes);
            setEntries(tips.map((tip, index) => ({
                key: index,
                tip,
                name: (tip.name || `Pinsel ${index + 1}`).slice(0, MAX_NAME_LENGTH),
                chosen: true,
                preview: tipPreviewUrl(tip),
            })));
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const setEntry = (key, fields) => setEntries((current) => current.map((entry) => (entry.key === key ? { ...entry, ...fields } : entry)));
    const chosen = entries.filter((entry) => entry.chosen);
    const namesOk = chosen.every((entry) => entry.name.trim());

    const upload = async () => {
        setBusy(true);
        setError(null);
        setDone(0);
        try {
            const created = [];
            for (const entry of chosen) {
                const spacing = Math.min(MAX_SPACING, Math.max(MIN_SPACING, entry.tip.spacing ?? DEFAULT_SPACING));
                const data = {
                    name: entry.name.trim(), section: 'BRUSH', style: 'Import', mapTypes: [], biomes: [],
                    sizeMinMeters: 0.1, sizeMaxMeters: 50, footprintCellsWide: 1, footprintCellsHigh: 1,
                    brushSpacing: spacing, buildingFlag: null, subcategory: null,
                    brushPressureSize: entry.tip.dynamics?.pressureSize ?? null,
                    brushPressureOpacity: entry.tip.dynamics?.pressureOpacity ?? null,
                };
                // One after the other: the server stores files; parallel uploads give no gain here.
                // eslint-disable-next-line no-await-in-loop
                created.push(await library.upload(data, await tipToPngBlob(entry.tip), `${entry.name.trim()}.png`));
                setDone((count) => count + 1);
            }
            onImported(created);
            onClose();
        } catch (err) {
            setError(`Import abgebrochen: ${err.message}`);
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog
            title="Pinsel importieren"
            onClose={onClose}
            wide
            footer={(
                <>
                    <span className="mm-muted">{chosen.length} von {entries.length} gewählt</span>
                    <span className="mm-spacer" />
                    <button type="button" className="mm-button" onClick={onClose} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={upload} disabled={busy || chosen.length === 0 || !namesOk}>
                        {busy && entries.length ? `Importiere ${done} / ${chosen.length}` : `${chosen.length} Pinsel importieren`}
                    </button>
                </>
            )}
        >
            <p className="mm-muted">
                Unterstützt: {BRUSH_FORMATS.map((format) => `${format.label} (.${format.extension})`).join(', ')}.
                Übernommen wird nur die Form der Spitze; Druck, Neigung und Körnung gehen verloren.
            </p>
            <input type="file" accept={ACCEPTED_EXTENSIONS} onChange={(event) => read(event.target.files?.[0])} disabled={busy} />
            {notes.map((note) => <Message key={note} kind="info">{note}</Message>)}
            <Message onClose={() => setError(null)}>{error}</Message>
            {entries.length > 1 && (
                <div className="mm-row">
                    <button type="button" className="mm-link" onClick={() => setEntries((current) => current.map((entry) => ({ ...entry, chosen: true })))}>Alle wählen</button>
                    <button type="button" className="mm-link" onClick={() => setEntries((current) => current.map((entry) => ({ ...entry, chosen: false })))}>Keine</button>
                </div>
            )}
            <ul className="mm-brush-import">
                {entries.map((entry) => (
                    <li key={entry.key} className={entry.chosen ? 'is-chosen' : ''}>
                        <label className="mm-brush-import__pick">
                            <input type="checkbox" checked={entry.chosen} onChange={(event) => setEntry(entry.key, { chosen: event.target.checked })} />
                            <img src={entry.preview} alt="" />
                        </label>
                        <input
                            type="text"
                            value={entry.name}
                            maxLength={MAX_NAME_LENGTH}
                            aria-label="Name des Pinsels"
                            onChange={(event) => setEntry(entry.key, { name: event.target.value })}
                        />
                        <span className="mm-muted">{entry.tip.width} × {entry.tip.height} px</span>
                    </li>
                ))}
            </ul>
        </Dialog>
    );
}
