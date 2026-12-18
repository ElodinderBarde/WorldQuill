package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import java.util.List;

/**
 * What the user hides on one map. hiddenLayers: toggled layer keys (layer id as text, "none" = without layer);
 * hiddenSymbols: sub-groups "<layer key>|<flag>"; hiddenMarkers, hiddenZones: ids. null = empty.
 */
public record MapViewStateRequest(List<String> hiddenLayers, List<String> hiddenSymbols, List<Integer> hiddenMarkers,
                                  List<Integer> hiddenZones) {
}
