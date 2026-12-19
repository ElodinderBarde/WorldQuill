package ch.Elodin.RealmQuill.slices.foundry.usecase.model;

/** What the module reports when it connects. */
public record FoundryClientInfo(String world, String foundryVersion, String moduleVersion, String user) {
}
