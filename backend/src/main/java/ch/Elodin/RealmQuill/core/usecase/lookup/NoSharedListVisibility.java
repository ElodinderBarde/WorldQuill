package ch.Elodin.RealmQuill.core.usecase.lookup;

import java.util.Map;
import java.util.Set;

/** Every entry visible, nothing remembered: for tests and lists without moderation. */
public class NoSharedListVisibility implements SharedListVisibility {

    @Override
    public Set<Integer> hiddenForCurrentUser(String listKey) {
        return Set.of();
    }

    @Override
    public void recordCreated(String listKey, int entryId) {
        // Nothing to remember.
    }

    @Override
    public Map<Integer, SharedListEntryInfo> infoOf(String listKey) {
        return Map.of();
    }

    @Override
    public void setHidden(String listKey, int entryId, boolean hidden) {
        // Nothing to remember.
    }

    @Override
    public void forget(String listKey, int entryId) {
        // Nothing to remember.
    }
}
