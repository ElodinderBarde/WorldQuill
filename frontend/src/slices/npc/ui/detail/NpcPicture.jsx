import ImageWithZoom from '@/core/ui/image/ImageWithZoom.jsx';
import { toNpcImagePath } from '../../adapter/npcViewConverter.js';

export default function NpcPicture({ npc }) {
    return (
        <div className="image-fill">
            <ImageWithZoom
                src={toNpcImagePath(npc)}
                alt={`Bild von ${npc?.firstname ?? 'NPC'}`}
                className="image-fill__img"
            />
        </div>
    );
}
