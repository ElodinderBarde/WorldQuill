import ImageWithZoom from '@/core/ui/image/ImageWithZoom.jsx';
import { toLocationMapPath } from '../adapter/locationConverter.js';

export default function LocationMap({ selectedLocation }) {
    const imagePath = toLocationMapPath(selectedLocation);

    if (!imagePath) {
        return <div style={{ textAlign: 'center', color: 'var(--rq-text-muted-color)' }}>Keine Karte verfügbar</div>;
    }

    return (
        <div style={{ textAlign: 'center', width: '100%', height: '100%', overflow: 'hidden' }}>
            <ImageWithZoom
                src={imagePath}
                alt={`Bild von ${selectedLocation.questlocation}`}
                imageStyle={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
        </div>
    );
}
