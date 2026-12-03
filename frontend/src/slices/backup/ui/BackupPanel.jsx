import { useRef } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { useBackup } from '../usecase/useBackup.js';
import './BackupPanel.css';

const saveFile = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
};

/** Settings entry "Sicherung": download all own data as ZIP, or read a backup into an account without worlds. */
export default function BackupPanel({ onClose }) {
    const { worlds, reloadWorlds } = useWorlds();
    const { status, exportAccount, importAccount } = useBackup(saveFile, reloadWorlds);
    const fileInput = useRef(null);
    const canImport = worlds.length === 0;

    const choose = (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file && window.confirm(`Sicherung „${file.name}“ in dieses Konto einlesen?`)) importAccount(file);
    };

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName="backup-panel" showCloseButton>
            <h2>Sicherung</h2>
            <section>
                <h3>Exportieren</h3>
                <p>Alle eigenen Daten als ZIP: Welten, NPCs, Shops, Quests, Notizen, Karten mit Bildern, Ruf, Log und Einstellungen.
                    Die Notizen liegen zusätzlich als Markdown-Dateien bei.</p>
                <button type="button" onClick={exportAccount} disabled={status.busy}>Sicherung herunterladen</button>
            </section>
            <section>
                <h3>Importieren</h3>
                <p>Liest eine Sicherung in dieses Konto ein. Das geht nur in einem Konto ohne Welten, damit nichts doppelt entsteht.</p>
                <input ref={fileInput} type="file" accept=".zip,application/zip" hidden onChange={choose} />
                <button type="button" onClick={() => fileInput.current?.click()} disabled={status.busy || !canImport}
                        title={canImport ? undefined : 'Nur in einem Konto ohne Welten'}>
                    Sicherung einlesen …
                </button>
                {!canImport && <p className="backup-panel__hint">Dieses Konto hat schon Welten. Für einen Import ein neues Konto anlegen.</p>}
            </section>
            {status.message && (
                <p className={status.error ? 'backup-panel__error' : 'backup-panel__status'} role={status.error ? 'alert' : 'status'}>
                    {status.message}
                </p>
            )}
        </Modal>
    );
}
