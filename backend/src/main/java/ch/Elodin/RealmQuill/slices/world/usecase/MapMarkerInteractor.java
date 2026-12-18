package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.MarkerNoteSource;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapMarkerRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.regex.Pattern;

/** Markers on a map (place, world, floor of a shop interior): list, set, change, note, remove. */
@Service
public class MapMarkerInteractor {

    static final int MAX_LABEL_LENGTH = 60;
    private static final double MIN_POSITION = 0.0;
    private static final double MAX_POSITION = 1.0;
    // Same range as the levels of the Map Maker (mapDocument.js MIN_LEVEL, MAX_LEVEL).
    private static final int MIN_LEVEL = -3;
    private static final int MAX_LEVEL = 3;
    /**
     * Flag of a marker: an NPC symbol (key such as "katze"; before V69 one letter a ... z) or a building (key such as
     * "taverne"). The frontend knows the images; the backend only checks the form, so a new building image needs no backend change.
     * Own symbols of the user: "eigen:" and the key of the symbol (OwnMapSymbol).
     */
    private static final Pattern FLAG = Pattern.compile("[a-z]|[a-z][a-z_]{1,39}|eigen:[0-9a-f]{4,20}");
    /** Color: key of the palette of the frontend (for example "red"); the backend checks only the form. */
    private static final Pattern COLOR = Pattern.compile("[a-z]{1,20}");

    private final MapMarkerGateway markerGateway;
    private final EntityGatewayCatalog gatewayCatalog;
    private final EntityNoteUpdater noteUpdater;
    private final MapScopes mapScopes;

    public MapMarkerInteractor(MapMarkerGateway markerGateway, EntityGatewayCatalog gatewayCatalog,
                               EntityNoteUpdater noteUpdater, MapScopes mapScopes) {
        this.markerGateway = markerGateway;
        this.gatewayCatalog = gatewayCatalog;
        this.noteUpdater = noteUpdater;
        this.mapScopes = mapScopes;
    }

    @Transactional(readOnly = true)
    public List<MapMarker> list(MapScope scope) {
        mapScopes.requireVisible(scope);
        return markerGateway.findOn(scope);
    }

    @Transactional
    public MapMarker create(MapScope scope, MapMarkerRequest request) {
        final MapMarker marker = new MapMarker();
        mapScopes.assign(scope, marker);
        apply(marker, request);
        return markerGateway.save(marker);
    }

    /** A floor of a shop interior is deleted: its markers and their notes go with it. */
    @Transactional
    public void deleteAllOnFloor(long imageId) {
        markerGateway.findOn(new MapScope.Floor(imageId)).forEach(this::remove);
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
        remove(markerGateway.getById(markerId));
    }

    private void remove(MapMarker marker) {
        noteUpdater.remove(marker);
        markerGateway.delete(marker);
    }

    private void apply(MapMarker marker, MapMarkerRequest request) {
        marker.setX(position(request.x(), "x"));
        marker.setY(position(request.y(), "y"));
        marker.setLabel(validLabel(request.label()));
        marker.setFlag(validFlag(request.flag()));
        marker.setColor(validColor(request.color()));
        marker.setClan(request.clanId() == null ? null : gatewayCatalog.<Clan, Integer>gatewayFor(Clan.class).getById(request.clanId()));
        marker.setShop(request.shopId() == null ? null : gatewayCatalog.<Shop, Integer>gatewayFor(Shop.class).getById(request.shopId()));
        marker.setNpc(request.npcId() == null ? null : gatewayCatalog.<Npc, Integer>gatewayFor(Npc.class).getById(request.npcId()));
        marker.setNoteSource(request.noteSource() == null ? MarkerNoteSource.OWN : request.noteSource());
        marker.setLinkedLocation(request.linkedLocationId() == null ? null : mapScopes.location(request.linkedLocationId()));
        marker.setLayer(mapScopes.layer(request.layerId()));
        marker.setLevel(validLevel(request.level()));
    }

    static double position(Double value, String axis) {
        if (value == null || value.isNaN() || value < MIN_POSITION || value > MAX_POSITION) {
            throw new IllegalArgumentException("Position " + axis + " muss zwischen 0 und 1 liegen.");
        }
        return value;
    }

    static Integer validLevel(Integer level) {
        if (level != null && (level < MIN_LEVEL || level > MAX_LEVEL)) {
            throw new IllegalArgumentException("Die Etage muss zwischen " + MIN_LEVEL + " und " + MAX_LEVEL + " liegen.");
        }
        return level;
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

    static String validColor(String color) {
        if (color == null || color.isBlank()) {
            return null;
        }
        if (!COLOR.matcher(color).matches()) {
            throw new IllegalArgumentException("Unbekannte Farbe: " + color);
        }
        return color;
    }
}
