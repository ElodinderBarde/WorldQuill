package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

/**
 * Place at one time of day. Target: a shop or a marker of the place map (at most one); the place follows from the
 * target. locationId alone: a place without target. Position: free text inside it, max. 100. All empty: no entry.
 */
public record NpcDayLocationRequest(Integer locationId, Integer shopId, Integer markerId, String position) {

    /** Place without target. */
    public NpcDayLocationRequest(Integer locationId, String position) {
        this(locationId, null, null, position);
    }
}
