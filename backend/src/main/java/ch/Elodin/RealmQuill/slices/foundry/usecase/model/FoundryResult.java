package ch.Elodin.RealmQuill.slices.foundry.usecase.model;

/** Answer of the module to a command: ok with value, or the error text of Foundry. */
public record FoundryResult(String requestId, boolean ok, Object value, String error) {
}
