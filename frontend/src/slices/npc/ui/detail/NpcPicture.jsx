import ImageWithZoom from '@/core/ui/image/ImageWithZoom.jsx';
import { toNpcImagePath } from '../../adapter/npcViewConverter.js';

export default function NpcPicture({ npc }) {
    return (
        <div style={{ textAlign: 'center' }}>
            <ImageWithZoom
                src={toNpcImagePath(npc)}
                alt={`Bild von ${npc?.firstname ?? 'NPC'}`}
                imageStyle={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'cover' }}
            />
        </div>
    );
}
