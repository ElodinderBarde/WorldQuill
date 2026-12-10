package ch.Elodin.RealmQuill.core.usecase.lookup;

import java.util.Map;
import java.util.Set;

/**
 * Port: creator and hiding of shared list entries. listKey: name of the list (entity class). The admin hides an
 * entry for all users except its creator; NPCs that use the entry keep it.
 */
public interface SharedListVisibility {

    /** Ids of the list that the current user does not see. */
    Set<Integer> hiddenForCurrentUser(String listKey);

    /** Remembers the current user as creator of a new entry. */
    void recordCreated(String listKey, int entryId);

    /** Creator and hiding of the entries that have this information. */
    Map<Integer, SharedListEntryInfo> infoOf(String listKey);

    void setHidden(String listKey, int entryId, boolean hidden);

    /** The entry is deleted: its information goes too. */
    void forget(String listKey, int entryId);
}
