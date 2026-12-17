package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarkerItem;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerItemRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapMarkerItemDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Items at markers (hidden objects, find spots). The marker must belong to the current user (tenant filter). */
@Service
public class MapMarkerItemInteractor {

    static final String FLOOR_MAP_NAME = "Stockwerk";

    private final MapMarkerItemGateway gateway;
    private final MapMarkerGateway markers;
    private final EntityGatewayCatalog gatewayCatalog;

    public MapMarkerItemInteractor(MapMarkerItemGateway gateway, MapMarkerGateway markers, EntityGatewayCatalog gatewayCatalog) {
        this.gateway = gateway;
        this.markers = markers;
        this.gatewayCatalog = gatewayCatalog;
    }

    @Transactional(readOnly = true)
    public List<MapMarkerItemDTO> ofMarker(int markerId) {
        return gateway.findByMarker(markerId).stream().map(MapMarkerItemInteractor::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<MapMarkerItemDTO> ofItem(int itemId) {
        return gateway.findByItem(itemId).stream().map(MapMarkerItemInteractor::toDto).toList();
    }

    @Transactional
    public MapMarkerItemDTO add(MapMarkerItemRequest request) {
        final int quantity = request.quantity() == null ? 1 : request.quantity();
        if (quantity < 1 || quantity > MapMarkerItem.MAX_QUANTITY) {
            throw new IllegalArgumentException("Die Anzahl muss zwischen 1 und " + MapMarkerItem.MAX_QUANTITY + " liegen.");
        }
        final String note = request.note() == null || request.note().isBlank() ? null : request.note().strip();
        if (note != null && note.length() > MapMarkerItem.MAX_NOTE_LENGTH) {
            throw new IllegalArgumentException("Die Notiz ist länger als " + MapMarkerItem.MAX_NOTE_LENGTH + " Zeichen.");
        }
        final MapMarker marker = markers.findById(request.markerId())
                .orElseThrow(() -> new NotFoundException("Markierung", request.markerId()));
        final Item item = gatewayCatalog.<Item, Integer>findById(Item.class, request.itemId())
                .orElseThrow(() -> new NotFoundException("Gegenstand", request.itemId()));
        final MapMarkerItem entry = new MapMarkerItem();
        entry.setMarker(marker);
        entry.setItem(item);
        entry.setQuantity(quantity);
        entry.setNote(note);
        return toDto(gateway.save(entry));
    }

    @Transactional
    public void remove(int id) {
        gateway.delete(gateway.getById(id));
    }

    private static MapMarkerItemDTO toDto(MapMarkerItem entry) {
        final MapMarker marker = entry.getMarker();
        final Item item = entry.getItem();
        return new MapMarkerItemDTO(entry.getId(), marker.getId(), marker.getLabel(), mapNameOf(marker),
                marker.getLocation() == null ? null : marker.getLocation().getId(), item.getId(), item.getItemName(),
                item.getRarity(), entry.getQuantity(), entry.getNote());
    }

    private static String mapNameOf(MapMarker marker) {
        if (marker.getLocation() != null) {
            return marker.getLocation().toString();
        }
        return marker.getCampaign() != null ? marker.getCampaign().getCampaignName() : FLOOR_MAP_NAME;
    }
}
