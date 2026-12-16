import { missingUsedParts, previewHints } from '../usecase/backupResult.js';

/** Parts of the chosen file with checkboxes, hints and the import button. */
export default function BackupImportPreview({ pending, busy, onToggle, onImport, onCancel }) {
    const { file, preview, chosen } = pending;
    const missing = missingUsedParts(preview, chosen);

    return (
        <div className="backup-preview">
            <p>
                <strong>{file.name}</strong>
                {preview.createdAt && <> vom {new Date(preview.createdAt).toLocaleString('de-CH')}</>}
                {' '}– {preview.images} Bilder, {preview.files} Karten-Dateien.
            </p>
            {preview.parts.length === 0 ? <p>Die Datei enthält keine Einträge.</p> : (
                <ul className="backup-preview__parts">
                    {preview.parts.map((part) => (
                        <li key={part.part}>
                            <label>
                                <input type="checkbox" checked={chosen.includes(part.part)} disabled={busy}
                                       onChange={() => onToggle(part.part)} />
                                {part.label} <span className="backup-panel__hint">({part.rows} Einträge)</span>
                            </label>
                        </li>
                    ))}
                </ul>
            )}
            {missing.length > 0 && (
                <p className="backup-panel__hint">
                    Nicht gewählt, aber verwendet: {missing.join(', ')}. Verweise darauf bleiben leer; Einträge, die den Verweis
                    brauchen, fehlen danach.
                </p>
            )}
            <ul className="backup-preview__hints">
                {previewHints(preview).map((hint) => <li key={hint}>{hint}</li>)}
            </ul>
            <div className="backup-preview__buttons">
                <button type="button" onClick={onCancel} disabled={busy}>Abbrechen</button>
                <button type="button" onClick={onImport} disabled={busy || chosen.length === 0}>Gewählte Teile importieren</button>
            </div>
        </div>
    );
}
