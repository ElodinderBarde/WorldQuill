import { useRef } from 'react';
import SettingsFrame from '@/core/ui/settings/SettingsFrame.jsx';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { useBackup } from '../usecase/useBackup.js';
import BackupImportPreview from './BackupImportPreview.jsx';
import './BackupPanel.css';

const saveFile = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
};

/**
 * Settings entry "Sicherung": download all own data as ZIP, or read chosen parts of a backup into this account. The
 * import adds the data to the existing worlds (merge); a preview shows the parts first.
 */
export default function BackupPanel({ onClose }) {
    const { reloadWorlds } = useWorlds();
    const backup = useBackup(saveFile, reloadWorlds);
    const { status } = backup;
    const fileInput = useRef(null);

    const choose = (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) backup.previewFile(file);
    };

    return (
        <SettingsFrame onClose={onClose} className="backup-panel">
            <h2>Sicherung</h2>
            <section>
                <h3>Exportieren</h3>
                <p>Alle eigenen Daten als ZIP: Welten, NPCs, Shops, Quests, Notizen, Karten mit Bildern, Ruf, Log und Einstellungen.
                    Die Notizen liegen zusätzlich als Markdown-Dateien bei.</p>
                <button type="button" onClick={backup.exportAccount} disabled={status.busy}>Sicherung herunterladen</button>
            </section>
            <section>
                <h3>Importieren</h3>
                <p>Liest gewählte Teile einer Sicherung in dieses Konto ein. Die Daten kommen zu den vorhandenen dazu. Vor dem
                    Import zeigt eine Vorschau, was die Datei enthält.</p>
                <input ref={fileInput} type="file" accept=".zip,application/zip" hidden onChange={choose} />
                {backup.pending ? (
                    <BackupImportPreview pending={backup.pending} busy={status.busy} onToggle={backup.togglePart}
                                         onImport={backup.importChosen} onCancel={backup.cancelImport} />
                ) : (
                    <button type="button" onClick={() => fileInput.current?.click()} disabled={status.busy}>
                        Sicherung wählen …
                    </button>
                )}
            </section>
            {status.message && (
                <p className={status.error ? 'backup-panel__error' : 'backup-panel__status'} role={status.error ? 'alert' : 'status'}>
                    {status.message}
                </p>
            )}
        </SettingsFrame>
    );
}
