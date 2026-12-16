import { useEffect, useState } from 'react';
import { noteImageUrl } from './noteImageStore.js';

/** Image embedded with ![[name]] or ![[name|width]]; a missing image shows its name. Give it key={name}. */
export default function NoteImage({ name, width }) {
    const [image, setImage] = useState({ url: null, failed: false });

    useEffect(() => {
        let active = true;
        noteImageUrl(name)
            .then((url) => { if (active) setImage({ url, failed: false }); })
            .catch(() => { if (active) setImage({ url: null, failed: true }); });
        return () => { active = false; };
    }, [name]);

    if (image.failed) return <span className="md-image-missing" title="Unter «Bilder» hochladen">Bild «{name}» fehlt</span>;
    if (!image.url) return <span className="md-image-loading">Bild «{name}» lädt …</span>;
    return <img className="md-note-image" src={image.url} alt={name} title={name} width={width || undefined} />;
}
