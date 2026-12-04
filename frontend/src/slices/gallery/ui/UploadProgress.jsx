import { uploadProgressText } from '../adapter/uploadProgressView.js';
import './Gallery.css';

/** Progress bar of an image upload; without a known fraction (server stores the image) the bar runs without a value. */
export default function UploadProgress({ progress }) {
    if (!progress) return null;
    const text = uploadProgressText(progress);
    return (
        <div className="upload-progress" role="status">
            <progress max={1} value={progress.fraction ?? undefined} aria-label={text} />
            <span>{text}</span>
        </div>
    );
}
