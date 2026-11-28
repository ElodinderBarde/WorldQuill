package ch.Elodin.RealmQuill.slices.player.usecase.model.request;

/** Body of PUT /api/player-characters/{id}/hit-points. */
public record HitPointsRequest(int current, int temporary) {
}
