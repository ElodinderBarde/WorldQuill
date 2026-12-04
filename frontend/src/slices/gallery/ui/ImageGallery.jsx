import ImageWithZoom from '@/core/ui/image/ImageWithZoom.jsx';
import { useGalleryImages } from '../usecase/useGalleryImages.js';
import { useGalleryImageUrl } from '../usecase/useGalleryImageUrl.js';
import ImageUploadButton from './ImageUploadButton.jsx';
import UploadProgress from './UploadProgress.jsx';
import './Gallery.css';

function GalleryThumbnail({ image, onRemove, disabled }) {
    const url = useGalleryImageUrl(image.id);
    return (
        <figure className="gallery__item">
            {url ? <ImageWithZoom src={url} alt={image.caption ?? 'Bild'} /> : <div className="gallery__placeholder">…</div>}
            <figcaption>
                <span>{image.caption}</span>
                <button type="button" className="gallery__remove" onClick={() => onRemove(image)} disabled={disabled}
                    title="Bild löschen" aria-label="Bild löschen">✕</button>
            </figcaption>
        </figure>
    );
}

/**
 * Images of one entity (monster, shop interior, clan crest, map). single: one image, a new upload replaces it.
 * Double click on an image shows it large.
 */
export default function ImageGallery({ subject, subjectId, title, single = false, emptyText = 'Noch keine Bilder.' }) {
    const gallery = useGalleryImages(subject, subjectId);

    if (subjectId == null) return null;

    return (
        <section className={single ? 'gallery gallery--single' : 'gallery'}>
            <header className="gallery__head">
                {title && <h3>{title}</h3>}
                <ImageUploadButton label={single && gallery.images.length > 0 ? 'Ersetzen' : 'Bild hinzufügen'}
                    multiple={!single} disabled={gallery.status.busy} onFiles={(files) => gallery.upload(files)} />
            </header>
            <UploadProgress progress={gallery.progress} />
            {gallery.status.error && <p className="gallery__error">{gallery.status.error}</p>}
            {gallery.images.length === 0
                ? <p className="gallery__empty">{emptyText}</p>
                : (
                    <div className={single ? 'gallery__grid gallery__grid--single' : 'gallery__grid'}>
                        {gallery.images.map((image) => (
                            <GalleryThumbnail key={image.id} image={image} onRemove={gallery.remove} disabled={gallery.status.busy} />
                        ))}
                    </div>
                )}
        </section>
    );
}
