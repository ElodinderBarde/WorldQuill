import { useId } from 'react';
import './Gallery.css';

const ACCEPTED_TYPES = 'image/png,image/jpeg,image/webp';

/** Button that opens the file selection for images (PNG, JPEG, WebP). onFiles receives the chosen files. */
export default function ImageUploadButton({ label, onFiles, multiple = false, disabled = false }) {
    const inputId = useId();

    const choose = (event) => {
        const files = Array.from(event.target.files ?? []);
        // Empty the field, so the same file can be chosen again after an error.
        event.target.value = '';
        if (files.length > 0) onFiles(files);
    };

    return (
        <>
            <label htmlFor={inputId} className="gallery__upload" aria-disabled={disabled}>{label}</label>
            <input id={inputId} type="file" accept={ACCEPTED_TYPES} multiple={multiple} hidden disabled={disabled} onChange={choose} />
        </>
    );
}
