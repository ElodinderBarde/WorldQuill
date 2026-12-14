package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.entity.DayRoutineRule;
import ch.Elodin.RealmQuill.slices.settlement.entity.DefaultDayRoutines;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.DayRoutineDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.DayRoutineRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeDTO;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DayRoutineRuleInteractorTest {

    private static final long OWNER = 3L;
    private static final long OTHER_OWNER = 4L;
    private static final long TAVERN = 1L;
    private static final long TOWN_HALL = 2L;

    /** Own rules per owner and shop type. */
    private final Map<Long, Map<Long, DayRoutineRule>> rules = new HashMap<>();
    private final DayRoutineRuleGateway gateway = new DayRoutineRuleGateway() {
        @Override
        public Map<Long, DayRoutineRule> findByOwner(long ownerId) {
            return Map.copyOf(rules.getOrDefault(ownerId, Map.of()));
        }

        @Override
        public void save(long ownerId, long shopTypeId, DayRoutineRule rule) {
            rules.computeIfAbsent(ownerId, id -> new HashMap<>()).put(shopTypeId, rule);
        }

        @Override
        public void delete(long ownerId, long shopTypeId) {
            rules.getOrDefault(ownerId, new HashMap<>()).remove(shopTypeId);
        }
    };
    private final ShopTypeCatalog catalog = () -> List.of(new ShopTypeDTO(TAVERN, "Taverne", List.of()),
            new ShopTypeDTO(TOWN_HALL, "Rathaus", List.of()));
    private final DayRoutineRuleInteractor interactor = new DayRoutineRuleInteractor(gateway, () -> OWNER, catalog, new DefaultDayRoutines());

    @Test
    void withoutOwnRulesEveryShopTypeHasItsDefault() {
        final List<DayRoutineDTO> list = interactor.list();

        assertThat(list).extracting(DayRoutineDTO::shopTypeName).containsExactly("Taverne", "Rathaus");
        assertThat(list).noneMatch(DayRoutineDTO::custom);
        assertThat(list.get(0).guestTimes()).containsExactly(TimeOfDay.NOON, TimeOfDay.EVENING, TimeOfDay.NIGHT);
    }

    @Test
    void anOwnRuleReplacesTheDefaultOnlyForItsOwner() {
        final DayRoutineDTO saved = interactor.save(TOWN_HALL,
                new DayRoutineRequest(List.of(TimeOfDay.MORNING), List.of(TimeOfDay.EVENING, TimeOfDay.MORNING), 2));

        assertThat(saved.custom()).isTrue();
        assertThat(saved.guestTimes()).containsExactly(TimeOfDay.MORNING, TimeOfDay.EVENING);
        assertThat(interactor.rulesByShopType().get(TOWN_HALL).guestWeight()).isEqualTo(2);
        assertThat(rules.get(OTHER_OWNER)).isNull();
    }

    @Test
    void resetReturnsToTheDefault() {
        interactor.save(TAVERN, new DayRoutineRequest(List.of(), List.of(), 0));

        final DayRoutineDTO reset = interactor.reset(TAVERN);

        assertThat(reset.custom()).isFalse();
        assertThat(interactor.rulesByShopType().get(TAVERN)).isEqualTo(new DefaultDayRoutines().forShopType("Taverne"));
    }

    @Test
    void anUnknownShopTypeOrAWrongWeightIsRejected() {
        assertThatThrownBy(() -> interactor.save(99L, new DayRoutineRequest(List.of(), List.of(), 1)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.save(TAVERN, new DayRoutineRequest(List.of(), List.of(), DayRoutineRule.MAX_GUEST_WEIGHT + 1)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.save(TAVERN, new DayRoutineRequest(List.of(), List.of(), null)))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
