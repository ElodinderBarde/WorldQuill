import { IMAGE_SUBJECT } from '@/slices/gallery/framework/api/galleryGateway.js';
import { useGalleryImages } from '@/slices/gallery/usecase/useGalleryImages.js';
import { useGalleryImageUrl } from '@/slices/gallery/usecase/useGalleryImageUrl.js';
import { CLAN_HOUSE_FLAG, FLAG_KIND, flagIcon, flagKind, markerColor } from '../adapter/mapMarkerView.js';
import { useOwnMapSymbols } from '../usecase/useOwnMapSymbols.js';

const ROUND_KINDS = new Set([FLAG_KIND.BUILDING, FLAG_KIND.SPECIAL]);

/** Crest of the clan (gallery); while it loads or without crest the house symbol. */
function ClanCrest({ clanId, fallback }) {
    const crest = useGalleryImages(IMAGE_SUBJECT.CLAN_CREST, clanId);
    const url = useGalleryImageUrl(crest.images[0]?.id ?? null);
    return <img src={url ?? fallback} alt="" draggable={false} className="map-pin__building" />;
}

/**
 * Symbol of a marker: image of the flag, crest of the clan (clan house with clan) or a plain dot.
 * The color of the marker is the dot color or a colored outline around the image (--pin-color).
 */
export default function MarkerIcon({ marker }) {
    // Renders again when the images of the own symbols arrive.
    useOwnMapSymbols();
    const flag = marker.flag ?? null;
    const icon = flagIcon(flag);
    const color = markerColor(marker.color);
    const style = color ? { '--pin-color': color } : undefined;
    const colorClass = color ? ' is-colored' : '';

    if (!icon) return <span className={`map-pin__dot${colorClass}`} style={style} />;
    if (flag === CLAN_HOUSE_FLAG && marker.clanId) {
        return <span className={`map-pin__icon${colorClass}`} style={style}><ClanCrest clanId={marker.clanId} fallback={icon} /></span>;
    }
    const round = ROUND_KINDS.has(flagKind(flag)) ? 'map-pin__building' : undefined;
    return <span className={`map-pin__icon${colorClass}`} style={style}><img src={icon} alt="" draggable={false} className={round} /></span>;
}
