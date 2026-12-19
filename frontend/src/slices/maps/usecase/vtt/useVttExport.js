import { useCallback, useState } from 'react';
import { buildVttZip, loadVttExport } from './vttPackage.js';

/** Download of the VTT export (ZIP) of a map, with busy state and message. */
export function useVttExport() {
    const [busyId, setBusyId] = useState(null);
    const [message, setMessage] = useState(null);

    const download = useCallback(async (mapId) => {
        setBusyId(mapId);
        setMessage(null);
        try {
            const exported = await loadVttExport(mapId);
            const zip = await buildVttZip(exported);
            const url = URL.createObjectURL(zip);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${exported.fileBase}-vtt.zip`;
            link.click();
            URL.revokeObjectURL(url);
            setMessage(`Export: ${exported.scene.walls.length} Mauern/Türen/Fenster, ${exported.scene.lights.length} Lichter.`);
        } catch (error) {
            setMessage(error.message ?? 'Der Export ist fehlgeschlagen.');
        } finally {
            setBusyId(null);
        }
    }, []);

    return { download, busyId, message };
}
