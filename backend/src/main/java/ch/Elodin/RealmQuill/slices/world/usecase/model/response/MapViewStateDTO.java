package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

import java.util.List;

/** What the user hides on one map; stored false: the user has not changed anything on this map yet. */
public record MapViewStateDTO(boolean stored, List<String> hiddenLayers, List<String> hiddenSymbols,
                              List<Integer> hiddenMarkers, List<Integer> hiddenZones) {
}
