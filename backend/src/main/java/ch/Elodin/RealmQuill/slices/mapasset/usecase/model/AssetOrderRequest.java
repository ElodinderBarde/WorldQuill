package ch.Elodin.RealmQuill.slices.mapasset.usecase.model;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;

import java.util.List;

/** New order of one section of the library, first asset first. */
public record AssetOrderRequest(AssetSection section, List<Long> assetIds) {
}
