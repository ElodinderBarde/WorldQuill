package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.MarkerNoteSource;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.regex.Pattern;

/** Markers on the map of a location: list, set, change, note, remove. */
@Service
public class MapMarkerInteractor {

    static final int MAX_LABEL_LENGTH = 60;
    private static final double MIN_POSITION = 0.0;
    private static final double MAX_POSITION = 1.0;
    /**
     * Flag of a marker: an NPC symbol (one letter a ... z) or a building (key such as "taverne"). The frontend
     * knows the images; the backend only checks the form, so a new building image needs no backend change.
     */
    private static final Pattern FLAG = Pattern.compile("[a-z]|[a-z][a-z_]{1,39}");

    private final MapMarkerGateway markerGateway;
    private final EntityGatewayCatalog gatewayCatalog;
    private final EntityNoteUpdater noteUpdater;

    public MapMarkerInteractor(MapMarkerGateway markerGateway, EntityGatewayCatalog gatewayCatalog,
                               EntityNoteUpdater noteUpdater) {
        this.markerGateway = markerGateway;
        this.gatewayCatalog = gatewayCatalog;
        this.noteUpdater = noteUpdater;
    }

    @Transactional(readOnly = true)
    public List<MapMarker> list(int locationId) {
        location(locationId);
        return markerGateway.findByLocationId(locationId);
    }

    @Transactional
    public MapMarker create(int locationId, MapMarkerRequest request) {
        final MapMarker marker = new MapMarker();
        marker.setLocation(location(locationId));
        apply(marker, request);
        return markerGateway.save(marker);
    }

    @Transactional
    public MapMarker update(int markerId, MapMarkerRequest request) {
        return markerGateway.modify(markerId, marker -> apply(marker, request));
    }

    /** Writes the shown note: the own note, or the shared note of the linked shop or NPC. */
    @Transactional
    public MapMarker saveNote(int markerId, String content) {
        return markerGateway.modify(markerId, marker -> noteUpdater.write(marker.shownNoteOwner(), content));
    }

    /** The note of the marker goes with it. */
    @Transactional
    public void delete(int markerId) {
        final MapMarker marker = markerGateway.getById(markerId);
        noteUpdater.remove(marker);
        markerGateway.delete(marker);
    }

    private void apply(MapMarker marker, MapMarkerRequest request) {
        marker.setX(position(request.x(), "x"));
        marker.setY(position(request.y(), "y"));
        marker.setLabel(validLabel(request.label()));
        marker.setFlag(validFlag(request.flag()));
        marker.setShop(request.shopId() == null ? null : gatewayCatalog.<Shop, Integer>gatewayFor(Shop.class).getById(request.shopId()));
        marker.setNpc(request.npcId() == null ? null : gatewayCatalog.<Npc, Integer>gatewayFor(Npc.class).getById(request.npcId()));
        marker.setNoteSource(request.noteSource() == null ? MarkerNoteSource.OWN : request.noteSource());
    }

    private Location location(int locationId) {
        return gatewayCatalog.<Location, Integer>gatewayFor(Location.class).getById(locationId);
    }

    static double position(Double value, String axis) {
        if (value == null || value.isNaN() || value < MIN_POSITION || value > MAX_POSITION) {
            throw new IllegalArgumentException("Position " + axis + " muss zwischen 0 und 1 liegen.");
        }
        return value;
    }

    static String validLabel(String label) {
        final String trimmed = label == null ? "" : label.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Markierung braucht einen Namen.");
        }
        if (trimmed.length() > MAX_LABEL_LENGTH) {
            throw new IllegalArgumentException("Der Name ist laenger als " + MAX_LABEL_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    static String validFlag(String flag) {
        if (flag == null || flag.isBlank()) {
            return null;
        }
        if (!FLAG.matcher(flag).matches()) {
            throw new IllegalArgumentException("Unbekannte Flagge: " + flag);
        }
        return flag;
    }
}
