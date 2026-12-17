package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PlaceMapDTO;

import java.util.Optional;

/**
 * Live interior map of a shop. "Interieurs aller Gebäude generieren" remembers the town map and the building stamp
 * (source map, source element); publishing the town map links that stamp to its shop (PublicationLink). The
 * interior belongs to the shop through both, without a column of its own: a republished town map keeps its stamp ids.
 */
public class ShopInteriors {

    private final DrawnMapGateway maps;
    private final PublicationLinkGateway links;
    private final MapOwnerProvider ownerProvider;
    private final DrawnMapInteractor mapInteractor;

    public ShopInteriors(DrawnMapGateway maps, PublicationLinkGateway links, MapOwnerProvider ownerProvider,
                         DrawnMapInteractor mapInteractor) {
        this.maps = maps;
        this.links = links;
        this.ownerProvider = ownerProvider;
        this.mapInteractor = mapInteractor;
    }

    /** The live interior of the shop with its layer pictures (empty list: not rendered yet); empty without one. */
    public Optional<PlaceMapDTO> liveInteriorOfShop(int shopId) {
        final long owner = ownerProvider.currentUserId();
        return links.findByShop(shopId).stream()
                .map((PublicationLink link) -> maps.findLiveBySource(owner, link.getMapId(), link.getElementId()))
                .flatMap(Optional::stream)
                .findFirst()
                .map(mapInteractor::toPlaceMap);
    }
}
