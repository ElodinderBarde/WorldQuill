import { useState } from 'react';
import { downloadBackup, previewBackup, uploadBackup } from '../framework/api/backupGateway.js';
import { allParts, backupFileName, importSummary } from './backupResult.js';

const IDLE = { busy: false, message: '', error: false };

/**
 * Export and import of the own account. save(blob, fileName) is given by the UI, so this hook has no DOM.
 * Import in two steps: the preview of a file (parts with their entries), then the import of the chosen parts.
 * After an import the worlds are loaded again (onImported).
 */
export function useBackup(save, onImported) {
    const [status, setStatus] = useState(IDLE);
    const [pending, setPending] = useState(null);

    const run = async (busyText, action) => {
        setStatus({ busy: true, message: busyText, error: false });
        try {
            setStatus({ busy: false, message: await action(), error: false });
        } catch (err) {
            setStatus({ busy: false, message: err?.message ?? 'Fehler', error: true });
        }
    };

    const exportAccount = () => run('Sicherung wird erstellt …', async () => {
        save(await downloadBackup(), backupFileName());
        return 'Sicherung heruntergeladen.';
    });

    const previewFile = (file) => run('Sicherung wird gelesen …', async () => {
        const preview = await previewBackup(file);
        setPending({ file, preview, chosen: allParts(preview) });
        return '';
    });

    const togglePart = (part) => setPending((current) => current && ({
        ...current,
        chosen: current.chosen.includes(part) ? current.chosen.filter((chosen) => chosen !== part) : [...current.chosen, part],
    }));

    const cancelImport = () => setPending(null);

    const importChosen = () => {
        if (!pending || pending.chosen.length === 0) return;
        const { file, chosen } = pending;
        setPending(null);
        run('Sicherung wird eingelesen …', async () => {
            const result = await uploadBackup(file, chosen);
            onImported?.();
            return importSummary(result);
        });
    };

    return { status, exportAccount, pending, previewFile, togglePart, cancelImport, importChosen };
}
