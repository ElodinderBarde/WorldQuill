package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.entity.SharedListEntry;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Shared list: like a lookup table, but every new entry remembers its creator, and the admin hides unsuitable
 * entries for all users except the creator. Reading by id stays: NPCs that use a hidden entry keep showing it.
 */
public class SharedListInteractor<T extends SharedListEntry> extends LookupInteractor<T, Integer> {

    private final EntityGateway<T, Integer> gateway;
    private final RandomSelector randomSelector;
    private final LookupWritePolicy writePolicy;
    private final SharedListVisibility visibility;
    private final String listKey;

    public SharedListInteractor(Class<T> entityType, EntityGateway<T, Integer> gateway, RandomSelector randomSelector,
                                LookupWritePolicy writePolicy, SharedListVisibility visibility) {
        super(gateway, randomSelector, writePolicy);
        this.gateway = gateway;
        this.randomSelector = randomSelector;
        this.writePolicy = writePolicy;
        this.visibility = visibility;
        this.listKey = entityType.getSimpleName();
    }

    @Override
    public List<T> getAll() {
        final Set<Integer> hidden = visibility.hiddenForCurrentUser(listKey);
        return gateway.findAll().stream().filter(entry -> !hidden.contains(entry.getId())).toList();
    }

    @Override
    public Optional<T> findRandom() {
        return randomSelector.pickOne(getAll());
    }

    /**
     * Hand-typed entries: an entry with the same key (case and spaces ignored) is returned instead of a second one,
     * also when the admin hides it. Synchronized: one interactor per list, and two NPCs saved at the same time with
     * the same new name must not both create it.
     */
    @Override
    public synchronized T create(T entity) {
        writePolicy.requireMayAdd();
        final String key = entity.listEntryKey();
        if (key == null || key.isEmpty()) {
            throw new IllegalArgumentException("Ein Listeneintrag braucht einen Text.");
        }
        final Optional<T> existing = gateway.findAll().stream()
                .filter(entry -> key.equals(entry.listEntryKey()))
                .min(Comparator.comparingInt(SharedListEntry::getId));
        if (existing.isPresent()) {
            return existing.get();
        }
        final T saved = super.create(entity);
        visibility.recordCreated(listKey, saved.getId());
        return saved;
    }

    @Override
    public void remove(Integer id) {
        super.remove(id);
        visibility.forget(listKey, id);
    }

    /** Every entry with creator and hiding, for the admin page (only admins). */
    public List<SharedListAdminEntryDTO<T>> adminEntries() {
        writePolicy.requireMayRemove();
        final var infos = visibility.infoOf(listKey);
        return gateway.findAll().stream()
                .sorted(Comparator.comparingInt(SharedListEntry::getId))
                .map(entry -> {
                    final SharedListEntryInfo info = infos.getOrDefault(entry.getId(), SharedListEntryInfo.UNKNOWN);
                    return new SharedListAdminEntryDTO<>(entry, info.createdBy(), info.createdByName(), info.hidden());
                })
                .toList();
    }

    /** Hides the entry for all users except its creator, or shows it again (only admins). */
    public void setHidden(int id, boolean hidden) {
        // Hiding removes the entry for the other users: the same right as removing it.
        writePolicy.requireMayRemove();
        gateway.getById(id);
        visibility.setHidden(listKey, id, hidden);
    }
}
