package ch.Elodin.RealmQuill.slices.npc.usecase.model.request;

import java.util.Arrays;

/** Order of the NPC list. The id is the creation order: the npc table has no creation date. */
public enum NpcSortOrder {
    /** Oldest first (default). */
    OLDEST,
    /** Newest first. */
    NEWEST,
    /** Members of one family together, NPCs without family at the end; inside a family the oldest first. */
    FAMILY;

    /** Order of a request value; empty or unknown: OLDEST. */
    public static NpcSortOrder of(String value) {
        return Arrays.stream(values()).filter(order -> order.name().equalsIgnoreCase(value)).findFirst().orElse(OLDEST);
    }
}
