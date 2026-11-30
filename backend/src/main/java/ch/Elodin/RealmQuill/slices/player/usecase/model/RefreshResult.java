package ch.Elodin.RealmQuill.slices.player.usecase.model;

/** Result of the update of one character of a party: ok, or the reason why not. */
public record RefreshResult(Long characterId, String characterName, boolean ok, String message) {
}
