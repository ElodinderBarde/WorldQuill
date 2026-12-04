package ch.Elodin.RealmQuill.slices.catalog.usecase.model;

/** Body of PUT /api/monsters/{id}/hidden and /api/items/{id}/hidden. */
public record HiddenRequest(boolean hidden) {
}
