package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

/** An item at a marker. quantity null: 1; note optional. */
public record MapMarkerItemRequest(int markerId, int itemId, Integer quantity, String note) {
}
