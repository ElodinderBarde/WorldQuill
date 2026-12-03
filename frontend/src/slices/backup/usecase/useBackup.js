import { useState } from 'react';
import { downloadBackup, uploadBackup } from '../framework/api/backupGateway.js';
import { backupFileName, importSummary } from './backupResult.js';

const IDLE = { busy: false, message: '', error: false };

/**
 * Export and import of the own account. save(blob, fileName) is given by the UI, so this hook has no DOM.
 * After an import the worlds are loaded again (onImported).
 */
export function useBackup(save, onImported) {
    const [status, setStatus] = useState(IDLE);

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

    const importAccount = (file) => run('Sicherung wird eingelesen …', async () => {
        const result = await uploadBackup(file);
        onImported?.();
        return importSummary(result);
    });

    return { status, exportAccount, importAccount };
}
