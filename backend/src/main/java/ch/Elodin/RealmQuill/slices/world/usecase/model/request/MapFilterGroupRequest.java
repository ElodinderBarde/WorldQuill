package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import java.util.List;

/** Filter group: name 1 ... 40 characters, unique per user; flags: 1 ... 60 marker symbols (see map_marker.flag). */
public record MapFilterGroupRequest(String name, List<String> flags) {
}
