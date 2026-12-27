package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.entity.ListEntryKey;
import ch.Elodin.RealmQuill.core.entity.SharedListEntry;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Creator and hiding of shared list entries: hidden for everybody except the creator. */
class SharedListInteractorTest {

    private static final long CREATOR = 7L;
    private static final long OTHER_USER = 8L;

    private final InMemoryEntries gateway = new InMemoryEntries();
    private final FakeVisibility visibility = new FakeVisibility();
    private boolean admin = true;
    private final LookupWritePolicy policy = new LookupWritePolicy() {
        @Override
        public void requireMayAdd() {
            // Everybody adds.
        }

        @Override
        public void requireMayRemove() {
            if (!admin) {
                throw new ForbiddenException("Nur ein Administrator darf das.");
            }
        }
    };
    private final SharedListInteractor<Hairstyle> interactor =
            new SharedListInteractor<>(Hairstyle.class, gateway, new RandomSelector(new Random(1)), policy, visibility);

    @Test
    void newEntryRemembersItsCreator() {
        visibility.currentUser = CREATOR;

        final Hairstyle saved = interactor.create(new Hairstyle(0, "Irokese"));

        final SharedListAdminEntryDTO<Hairstyle> entry = interactor.adminEntries().get(0);
        assertEquals(saved.getId(), entry.entry().getId());
        assertEquals(CREATOR, entry.createdBy());
    }

    @Test
    void hiddenEntryStaysOnlyForItsCreator() {
        visibility.currentUser = CREATOR;
        final Hairstyle own = interactor.create(new Hairstyle(0, "Irokese"));
        interactor.create(new Hairstyle(0, "Zopf"));

        interactor.setHidden(own.getId(), true);

        assertEquals(2, interactor.getAll().size());
        visibility.currentUser = OTHER_USER;
        assertEquals(List.of("Zopf"), interactor.getAll().stream().map(Hairstyle::name).toList());
        assertEquals("Zopf", interactor.findRandom().orElseThrow().name());
        assertTrue(interactor.findById(own.getId()).isPresent(), "NPCs that use the entry keep it");
    }

    @Test
    void showingAgainMakesTheEntryVisibleForEverybody() {
        visibility.currentUser = CREATOR;
        final Hairstyle own = interactor.create(new Hairstyle(0, "Irokese"));
        interactor.setHidden(own.getId(), true);

        interactor.setHidden(own.getId(), false);

        visibility.currentUser = OTHER_USER;
        assertEquals(1, interactor.getAll().size());
    }

    @Test
    void sameTextReturnsTheExistingEntryIgnoringCaseAndSpaces() {
        visibility.currentUser = CREATOR;
        final Hairstyle first = interactor.create(new Hairstyle(0, "Langer Zopf"));

        final Hairstyle again = interactor.create(new Hairstyle(0, "  langer   ZOPF "));

        assertEquals(first.getId(), again.getId());
        assertEquals(1, interactor.adminEntries().size());
    }

    @Test
    void hiddenEntryIsReusedInsteadOfASecondOne() {
        visibility.currentUser = CREATOR;
        final Hairstyle hidden = interactor.create(new Hairstyle(0, "Irokese"));
        interactor.setHidden(hidden.getId(), true);
        visibility.currentUser = OTHER_USER;

        assertEquals(hidden.getId(), interactor.create(new Hairstyle(0, "irokese")).getId());
    }

    @Test
    void entryWithoutTextIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> interactor.create(new Hairstyle(0, "   ")));
    }

    @Test
    void onlyAnAdminSeesTheCreatorsAndHides() {
        visibility.currentUser = CREATOR;
        final Hairstyle own = interactor.create(new Hairstyle(0, "Irokese"));
        admin = false;

        assertThrows(ForbiddenException.class, interactor::adminEntries);
        assertThrows(ForbiddenException.class, () -> interactor.setHidden(own.getId(), true));
    }

    @Test
    void removingAnEntryForgetsItsCreator() {
        visibility.currentUser = CREATOR;
        final Hairstyle own = interactor.create(new Hairstyle(0, "Irokese"));

        interactor.remove(own.getId());

        assertTrue(visibility.infoOf(Hairstyle.class.getSimpleName()).isEmpty());
    }

    private record Hairstyle(int id, String name) implements SharedListEntry {

        @Override
        public int getId() {
            return id;
        }

        @Override
        public String listEntryKey() {
            return ListEntryKey.of(name);
        }
    }

    private static final class InMemoryEntries implements EntityGateway<Hairstyle, Integer> {

        private final Map<Integer, Hairstyle> entries = new HashMap<>();
        private int nextId = 1;

        @Override
        public List<Hairstyle> findAll() {
            return new ArrayList<>(entries.values());
        }

        @Override
        public Optional<Hairstyle> findById(Integer id) {
            return Optional.ofNullable(entries.get(id));
        }

        @Override
        public Hairstyle save(Hairstyle entity) {
            final Hairstyle saved = entity.id() == 0 ? new Hairstyle(nextId++, entity.name()) : entity;
            entries.put(saved.id(), saved);
            return saved;
        }

        @Override
        public void delete(Hairstyle entity) {
            entries.remove(entity.id());
        }

        @Override
        public void deleteById(Integer id) {
            entries.remove(id);
        }

        @Override
        public String entityName() {
            return "Frisur";
        }
    }

    /** Same rule as the SQL of JdbcSharedListVisibility. */
    private static final class FakeVisibility implements SharedListVisibility {

        private final Map<Integer, SharedListEntryInfo> infos = new HashMap<>();
        private long currentUser;

        @Override
        public Set<Integer> hiddenForCurrentUser(String listKey) {
            return infos.entrySet().stream()
                    .filter(entry -> entry.getValue().hidden()
                            && (entry.getValue().createdBy() == null || entry.getValue().createdBy() != currentUser))
                    .map(Map.Entry::getKey)
                    .collect(Collectors.toCollection(HashSet::new));
        }

        @Override
        public void recordCreated(String listKey, int entryId) {
            infos.put(entryId, new SharedListEntryInfo(currentUser, "user" + currentUser, false));
        }

        @Override
        public Map<Integer, SharedListEntryInfo> infoOf(String listKey) {
            return Map.copyOf(infos);
        }

        @Override
        public void setHidden(String listKey, int entryId, boolean hidden) {
            final SharedListEntryInfo info = infos.getOrDefault(entryId, SharedListEntryInfo.UNKNOWN);
            infos.put(entryId, new SharedListEntryInfo(info.createdBy(), info.createdByName(), hidden));
        }

        @Override
        public void forget(String listKey, int entryId) {
            infos.remove(entryId);
        }
    }
}
