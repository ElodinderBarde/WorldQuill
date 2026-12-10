package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

/** Test run of the rules for one place. seed: same seed, same generated names (null = random). */
public record PlanRequest(long placeId, String mapType, Long seed) {
}
