import { useCallback, useEffect, useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import NoteImage from './NoteImage.jsx';
import {
    deleteNoteImage, deleteUnusedNoteImages, imageFilesOf, listNoteImages, listUnusedNoteImages, uploadNoteImage,
} from './noteImageStore.js';

const THUMBNAIL_WIDTH = 96;
const FAILED_MESSAGE = 'Aktion fehlgeschlagen.';

/**
 * Images of the texts: upload, embed at the cursor (onInsert(names); without it the button is missing), delete,
 * clean up the images that no text embeds.
 */
export default function NoteImageManager({ onInsert, onClose }) {
    const [images, setImages] = useState([]);
    const [unused, setUnused] = useState(null);
    const [message, setMessage] = useState(null);
    const [busy, setBusy] = useState(false);

    const run = useCallback(async (action) => {
        setBusy(true);
        setMessage(null);
        try {
            await action();
        } catch (err) {
            setMessage(err?.message || FAILED_MESSAGE);
        } finally {
            setBusy(false);
        }
    }, []);

    const reload = useCallback(() => run(async () => setImages(await listNoteImages())), [run]);
    useEffect(() => { reload(); }, [reload]);

    const upload = (files) => run(async () => {
        for (const file of imageFilesOf(files)) await uploadNoteImage(file);
        setImages(await listNoteImages());
    });

    const remove = (image) => {
        if (!window.confirm(`«${image.fileName}» löschen? Texte, die das Bild einbinden, zeigen dann «Bild fehlt».`)) return;
        run(async () => {
            await deleteNoteImage(image);
            setImages((current) => current.filter((entry) => entry.id !== image.id));
        });
    };

    const cleanUp = () => run(async () => {
        const result = await deleteUnusedNoteImages(unused);
        setUnused(null);
        setMessage(`${result.deleted} Bilder gelöscht.`);
        setImages(await listNoteImages());
    });

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton lockBodyScroll contentClassName="modal-content md-image-manager">
            <h2>Bilder der Notizen</h2>
            <p className="md-image-manager__hint">
                Einbinden mit <code>![[name.webp]]</code>, mit Breite <code>![[name.webp|300]]</code>. Bilder lassen sich auch
                direkt in das Textfeld ziehen oder einfügen (Strg+V). PNG, JPEG, WebP oder GIF (auch animiert), höchstens 10 MB.
            </p>
            <div className="md-image-manager__actions">
                <label className="md-image-manager__upload">
                    Bilder hochladen
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple disabled={busy}
                           onChange={(event) => { upload(event.target.files); event.target.value = ''; }} />
                </label>
                <button type="button" disabled={busy} onClick={() => run(async () => setUnused(await listUnusedNoteImages()))}>
                    Unbenutzte suchen
                </button>
            </div>
            {message && <p role="status">{message}</p>}
            {unused && (
                <div className="md-image-manager__unused">
                    {unused.length === 0 ? <p>Jedes Bild ist in einem Text eingebunden.</p> : (
                        <>
                            <p>Kein Text bindet diese Bilder ein (auch nicht im Papierkorb): {unused.map((image) => image.fileName).join(', ')}</p>
                            <button type="button" disabled={busy} onClick={cleanUp}>{unused.length} Bilder löschen</button>
                        </>
                    )}
                    <button type="button" onClick={() => setUnused(null)}>Schliessen</button>
                </div>
            )}
            {images.length === 0 && !busy && <p>Noch keine Bilder.</p>}
            <ul className="md-image-manager__list">
                {images.map((image) => (
                    <li key={image.id}>
                        <NoteImage key={image.fileName} name={image.fileName} width={THUMBNAIL_WIDTH} />
                        <code>{image.fileName}</code>
                        <span className="md-image-manager__buttons">
                            {onInsert && <button type="button" onClick={() => onInsert([image.fileName])}>Einfügen</button>}
                            <button type="button" disabled={busy} onClick={() => remove(image)}>Löschen</button>
                        </span>
                    </li>
                ))}
            </ul>
        </Modal>
    );
}
