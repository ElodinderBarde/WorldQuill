package ch.Elodin.RealmQuill.slices.map.usecase.model;

import ch.Elodin.RealmQuill.slices.npc.entity.DayActivity;

/** Where an NPC is at one time of day: in a shop, at a marker (its home) or somewhere in the place (no target). */
public record DayPlace(DayActivity activity, Integer shopId, Integer markerId) {

    public static DayPlace inShop(DayActivity activity, int shopId) {
        return new DayPlace(activity, shopId, null);
    }

    public static DayPlace atHome(int markerId) {
        return new DayPlace(DayActivity.HOME, null, markerId);
    }

    public static DayPlace roaming() {
        return new DayPlace(DayActivity.ROAMING, null, null);
    }
}
