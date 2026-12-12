package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.request.ShopPositionNameRequest;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopPositionDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Own and global positions: visibility, own changes only, no foreign assignment, no delete while assigned. */
class ShopPositionInteractorTest {

    private static final long ME = 1L;
    private static final long OTHER = 2L;
    private static final int HOST = 10;
    private static final int GUARD = 11;
    private static final int MY_FISHER = 20;
    private static final int OTHER_FERRYMAN = 30;
    private static final int UNKNOWN = 99;

    private final InMemoryPositions gateway = new InMemoryPositions();
    private final AppUser user = new AppUser();
    private final CurrentUserGateway currentUser = () -> user;
    private final ShopPositionInteractor interactor = new ShopPositionInteractor(gateway, currentUser);

    @BeforeEach
    void setUp() {
        user.setId(ME);
        gateway.add(HOST, "Wirt", null);
        gateway.add(GUARD, "Wächter", null);
        gateway.add(MY_FISHER, "Fischer", ME);
        gateway.add(OTHER_FERRYMAN, "Fährmann", OTHER);
    }

    @Test
    void visiblePositions_globalAndOwnSortedByGermanName() {
        assertThat(interactor.visiblePositions()).containsExactly(
                new ShopPositionDTO(MY_FISHER, "Fischer", false),
                new ShopPositionDTO(GUARD, "Wächter", true),
                new ShopPositionDTO(HOST, "Wirt", true));
    }

    @Test
    void createOwn_belongsToTheCurrentUser() {
        final ShopPositionDTO created = interactor.createOwn(new ShopPositionNameRequest("  Fährmann "));

        assertThat(created.position()).isEqualTo("Fährmann");
        assertThat(created.global()).isFalse();
        assertThat(gateway.positions.get(created.id()).getOwnerId()).isEqualTo(ME);
    }

    @Test
    void createOwn_refusesTheNameOfAGlobalOrOwnPosition() {
        assertThatThrownBy(() -> interactor.createOwn(new ShopPositionNameRequest("wachter")))
                .isInstanceOf(ConflictException.class).hasMessageContaining("«Wächter»").hasMessageContaining("allgemeine");
        assertThatThrownBy(() -> interactor.createOwn(new ShopPositionNameRequest("FISCHER")))
                .isInstanceOf(ConflictException.class).hasMessageContaining("«Fischer»");
        assertThat(gateway.positions).hasSize(4);
    }

    @Test
    void createOwn_refusesEmptyAndTooLongNames() {
        assertThatThrownBy(() -> interactor.createOwn(new ShopPositionNameRequest("  "))).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.createOwn(null)).isInstanceOf(IllegalArgumentException.class);
        final String tooLong = "x".repeat(ShopPositionInteractor.MAX_NAME_LENGTH + 1);
        assertThatThrownBy(() -> interactor.createOwn(new ShopPositionNameRequest(tooLong)))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void renameOwn_ownNameMayChangeItsCase() {
        interactor.renameOwn(MY_FISHER, new ShopPositionNameRequest("fischer"));

        assertThat(gateway.positions.get(MY_FISHER).getPosition()).isEqualTo("fischer");
    }

    @Test
    void renameOwn_globalOrForeignPosition_isRefused() {
        assertThatThrownBy(() -> interactor.renameOwn(HOST, new ShopPositionNameRequest("Gastwirt")))
                .isInstanceOf(ForbiddenException.class).hasMessageContaining("Administrator");
        assertThatThrownBy(() -> interactor.renameOwn(OTHER_FERRYMAN, new ShopPositionNameRequest("Fährfrau")))
                .isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.renameOwn(UNKNOWN, new ShopPositionNameRequest("Hafen")))
                .isInstanceOf(NotFoundException.class);
        assertThat(gateway.positions.get(HOST).getPosition()).isEqualTo("Wirt");
        assertThat(gateway.positions.get(OTHER_FERRYMAN).getPosition()).isEqualTo("Fährmann");
    }

    @Test
    void deleteOwn_unassigned_deletes() {
        interactor.deleteOwn(MY_FISHER);

        assertThat(gateway.positions).doesNotContainKey(MY_FISHER);
    }

    @Test
    void deleteOwn_assignedToAnNpc_isRefused() {
        gateway.assignments.put(MY_FISHER, 1L);

        assertThatThrownBy(() -> interactor.deleteOwn(MY_FISHER))
                .isInstanceOf(ConflictException.class).hasMessageContaining("einem NPC");
        assertThat(gateway.positions).containsKey(MY_FISHER);
    }

    @Test
    void deleteOwn_assignedInTheMeantime_isRefused() {
        gateway.assignedAfterCheck = true;

        assertThatThrownBy(() -> interactor.deleteOwn(MY_FISHER)).isInstanceOf(ConflictException.class);
        assertThat(gateway.positions).containsKey(MY_FISHER);
    }

    @Test
    void deleteOwn_globalOrForeignPosition_isRefused() {
        assertThatThrownBy(() -> interactor.deleteOwn(GUARD)).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.deleteOwn(OTHER_FERRYMAN)).isInstanceOf(ForbiddenException.class);
        assertThat(gateway.positions).containsKeys(GUARD, OTHER_FERRYMAN);
    }

    @Test
    void requireAssignable_globalAndOwnPositions() {
        assertThat(interactor.requireAssignable(HOST).getId()).isEqualTo(HOST);
        assertThat(interactor.requireAssignable(MY_FISHER).getId()).isEqualTo(MY_FISHER);
    }

    @Test
    void requireAssignable_foreignPosition_isForbiddenAndUnknownIsABadRequest() {
        assertThatThrownBy(() -> interactor.requireAssignable(OTHER_FERRYMAN)).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.requireAssignable(UNKNOWN)).isInstanceOf(IllegalArgumentException.class);
    }

    /** Positions in a map; assignments per position id. */
    private static final class InMemoryPositions implements ShopPositionGateway {

        private final Map<Integer, ShopEmployee> positions = new HashMap<>();
        private final Map<Integer, Long> assignments = new HashMap<>();
        private boolean assignedAfterCheck;
        private int nextId = 100;

        void add(int id, String name, Long ownerId) {
            final ShopEmployee position = new ShopEmployee();
            position.setId(id);
            position.setPosition(name);
            position.setOwnerId(ownerId);
            positions.put(id, position);
        }

        @Override
        public List<ShopEmployee> findVisibleTo(long ownerId) {
            return positions.values().stream().filter(position -> position.isVisibleTo(ownerId)).toList();
        }

        @Override
        public Optional<ShopEmployee> findById(int id) {
            return Optional.ofNullable(positions.get(id));
        }

        @Override
        public ShopEmployee save(ShopEmployee position) {
            if (position.getId() == 0) {
                position.setId(nextId++);
            }
            positions.put(position.getId(), position);
            return position;
        }

        @Override
        public long countAssignments(int id) {
            return assignments.getOrDefault(id, 0L);
        }

        @Override
        public boolean deleteUnassigned(int id) {
            if (assignedAfterCheck || countAssignments(id) > 0) {
                return false;
            }
            return positions.remove(id) != null;
        }
    }
}
