package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.MapViewState;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapScope;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.MapViewStateRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.MapViewStateDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;

/**
 * What the user hides on one map (large map): layers, sub-groups, single markers and zones. One state per user and
 * map; the map must belong to the user (MapScopes). Keys are not checked against the layers and markers: a deleted
 * layer or marker only leaves a key that matches nothing (the frontend ignores it).
 */
@Service
public class MapViewStateInteractor {

    /** More entries than any map holds; protects the JSON columns. */
    static final int MAX_ENTRIES = 5000;
    /** A layer key is an id or "none", a sub-group key adds "|" and a flag key (up to 40 characters). */
    static final int MAX_KEY_LENGTH = 80;

    private final MapViewStateGateway gateway;
    private final MapScopes mapScopes;

    public MapViewStateInteractor(MapViewStateGateway gateway, MapScopes mapScopes) {
        this.gateway = gateway;
        this.mapScopes = mapScopes;
    }

    @Transactional(readOnly = true)
    public MapViewStateDTO get(MapScope scope) {
        mapScopes.requireVisible(scope);
        return gateway.findOn(scope).map(MapViewStateInteractor::toDto)
                .orElseGet(() -> new MapViewStateDTO(false, List.of(), List.of(), List.of(), List.of()));
    }

    /** Replaces the state of the map (the frontend always sends all four lists). */
    @Transactional
    public MapViewStateDTO save(MapScope scope, MapViewStateRequest request) {
        mapScopes.requireVisible(scope);
        final MapViewState state = gateway.findOn(scope).orElseGet(() -> newState(scope));
        state.setHiddenLayers(validKeys(request.hiddenLayers()));
        state.setHiddenSymbols(validKeys(request.hiddenSymbols()));
        state.setHiddenMarkers(validIds(request.hiddenMarkers()));
        state.setHiddenZones(validIds(request.hiddenZones()));
        return toDto(gateway.save(state));
    }

    private static MapViewState newState(MapScope scope) {
        final MapViewState state = new MapViewState();
        switch (scope) {
            case MapScope.Place place -> state.setLocationId(place.locationId());
            case MapScope.World world -> state.setCampaignId(world.campaignId());
            case MapScope.Floor floor -> state.setImageId(floor.imageId());
            case MapScope.DrawnFloor drawnFloor -> state.setDrawnMapId(drawnFloor.drawnMapId());
        }
        return state;
    }

    /** Trimmed keys, each once, without empty ones. */
    static List<String> validKeys(List<String> keys) {
        final List<String> result = List.copyOf(new LinkedHashSet<>((keys == null ? List.<String>of() : keys).stream()
                .filter(Objects::nonNull).map(String::trim).filter(key -> !key.isEmpty()).toList()));
        requireSize(result.size());
        result.forEach(key -> {
            if (key.length() > MAX_KEY_LENGTH) {
                throw new IllegalArgumentException("Ein Schluessel ist laenger als " + MAX_KEY_LENGTH + " Zeichen.");
            }
        });
        return result;
    }

    /** Positive ids, each once, as text for the JSON column. */
    static List<String> validIds(List<Integer> ids) {
        final List<String> result = List.copyOf(new LinkedHashSet<>((ids == null ? List.<Integer>of() : ids).stream()
                .filter(Objects::nonNull).filter(id -> id > 0).map(String::valueOf).toList()));
        requireSize(result.size());
        return result;
    }

    private static void requireSize(int size) {
        if (size > MAX_ENTRIES) {
            throw new IllegalArgumentException("Zu viele ausgeblendete Eintraege (hoechstens " + MAX_ENTRIES + ").");
        }
    }

    private static MapViewStateDTO toDto(MapViewState state) {
        return new MapViewStateDTO(true, state.getHiddenLayers(), state.getHiddenSymbols(), ids(state.getHiddenMarkers()),
                ids(state.getHiddenZones()));
    }

    /** Ids from the JSON column; a value that is no number is skipped. */
    private static List<Integer> ids(List<String> values) {
        return values.stream().filter(value -> value.matches("\\d{1,9}")).map(Integer::valueOf).toList();
    }
}
