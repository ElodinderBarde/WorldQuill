package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;
import ch.Elodin.RealmQuill.slices.map.framework.stub.SampleMapPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.entity.ConditionField;
import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;
import ch.Elodin.RealmQuill.slices.settlement.entity.RuleCondition;
import ch.Elodin.RealmQuill.slices.settlement.entity.RuleMode;
import ch.Elodin.RealmQuill.slices.settlement.entity.SettlementRule;
import ch.Elodin.RealmQuill.slices.settlement.entity.ShopRequirement;
import ch.Elodin.RealmQuill.slices.settlement.framework.stub.SampleSettlementPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.JobPositionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.NameRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.PlanRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.PlannedShopDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementPlanDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementRuleDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementRuleRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeDTO;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SettlementRuleInteractorTest {

    private static final long OWNER = 1;
    private static final long AURELIA = 1;
    private static final long KALTENBACH = 11;
    private static final long FROSTHAIN = 22;
    private static final long TAVERN = 1;
    private static final long BANK = 2;
    private static final long BOOKSHOP = 4;
    private static final List<ShopTypeDTO> SHOP_TYPES = List.of(
            new ShopTypeDTO(TAVERN, "Taverne", List.of(new JobPositionDTO(10, "Wirt"), new JobPositionDTO(11, "Schankmagd"))),
            new ShopTypeDTO(BANK, "Bank", List.of(new JobPositionDTO(12, "Bankier"), new JobPositionDTO(13, "Kassier"))),
            new ShopTypeDTO(BOOKSHOP, "Bücherei", List.of(new JobPositionDTO(14, "Bibliothekar"))));

    private final InMemoryRuleGateway gateway = new InMemoryRuleGateway();
    /** Proposals in a fixed order; the test controls which proposals collide. */
    private final Deque<String> proposals = new ArrayDeque<>();
    private final SettlementRuleInteractor interactor = new SettlementRuleInteractor(gateway, () -> OWNER,
            new SampleMapPlaceDirectory(), new SampleSettlementPlaceDirectory(), () -> SHOP_TYPES,
            worldId -> worldId == AURELIA ? List.of("Zum Goldenen Krug") : List.of(),
            (type, random) -> proposals.isEmpty() ? "Zum Goldenen Krug" : proposals.poll(),
            Clock.fixed(Instant.parse("2026-12-10T10:00:00Z"), ZoneOffset.UTC));

    private static SettlementRuleRequest aureliaRule() {
        return new SettlementRuleRequest(AURELIA, " Konföderierte Städte ", true, RuleMode.ADD, 60,
                List.of(new RuleCondition(ConditionField.PLACE_KIND, "CITY"), new RuleCondition(ConditionField.FACTION, "1")),
                List.of(new ShopRequirement(BANK, 2, List.of("Pontisbank", "Konföderiertenbank"), false),
                        new ShopRequirement(BOOKSHOP, 3, List.of("Der Lernende", "Der Wissende", "Der Lesende"), false),
                        new ShopRequirement(TAVERN, 2, List.of(), false)),
                "Die Pontisbank steht am Hauptplatz.", null);
    }

    @Test
    void createKeepsTheRuleAndTrimsTheName() {
        final SettlementRuleDTO created = interactor.create(aureliaRule());

        assertThat(created.name()).isEqualTo("Konföderierte Städte");
        assertThat(created.shopRequirements()).hasSize(3);
        assertThat(interactor.list()).hasSize(1);
    }

    @Test
    void planOfAConfederateCityHasFixedNamesAndUniqueGeneratedNames() {
        interactor.create(aureliaRule());
        // The first proposal exists in the world, the second is a fixed rule name: both must be rerolled.
        proposals.addAll(List.of("zum goldenen  krug", "Der Lesende", "Zum Roten Hahn", "Zum Roten Hahn", "Zum Alten Fass"));

        final SettlementPlanDTO plan = interactor.plan(new PlanRequest(KALTENBACH, "CITY", 1L));

        assertThat(plan.shops()).extracting(PlannedShopDTO::name).containsExactly(
                "Pontisbank", "Konföderiertenbank", "Der Lernende", "Der Wissende", "Der Lesende",
                "Zum Roten Hahn", "Zum Alten Fass");
        assertThat(plan.shops().getFirst().source()).isEqualTo(PlannedShopDTO.NameSource.RULE);
        assertThat(plan.shops().getLast().source()).isEqualTo(PlannedShopDTO.NameSource.GENERATED);
        assertThat(plan.shops().getLast().positions()).containsExactly("Wirt", "Schankmagd");
        assertThat(plan.specialNotes()).containsExactly("Konföderierte Städte: Die Pontisbank steht am Hauptplatz.");
    }

    @Test
    void planOfAnotherPlaceDoesNotApplyTheRule() {
        interactor.create(aureliaRule());

        final SettlementPlanDTO plan = interactor.plan(new PlanRequest(FROSTHAIN, null, 1L));

        assertThat(plan.place().kind()).isEqualTo(PlaceKind.VILLAGE);
        assertThat(plan.shops()).isEmpty();
        assertThat(plan.appliedRules()).isEmpty();
    }

    @Test
    void generatorRunsOutOfProposalsAndANumberMakesTheNameUnique() {
        // Every proposal is the existing name: after the attempts the picker appends a number.
        final String name = interactor.generateName(new NameRequest(AURELIA, TAVERN, List.of("Zum Goldenen Krug 2"))).name();

        assertThat(name).isEqualTo("Zum Goldenen Krug 3");
    }

    @Test
    void manualNameGetsOnlyAHintAndRuleNamesAreExempt() {
        interactor.create(aureliaRule());

        assertThat(interactor.checkName(AURELIA, " zum Goldenen krug").taken()).isTrue();
        assertThat(interactor.checkName(AURELIA, "Pontisbank").taken()).isFalse();
        assertThat(interactor.checkName(AURELIA, "Pontisbank").hint()).contains("Konföderierte Städte");
        assertThat(interactor.checkName(2L, "Zum Goldenen Krug").taken()).isFalse();
    }

    @Test
    void updateNeedsTheCurrentVersion() {
        final SettlementRuleDTO created = interactor.create(aureliaRule());
        final SettlementRuleRequest stale = new SettlementRuleRequest(AURELIA, "Neu", true, RuleMode.ADD, 10, List.of(),
                List.of(), null, created.version() + 1);

        assertThatThrownBy(() -> interactor.update(created.id(), stale)).isInstanceOf(VersionConflictException.class);
    }

    @Test
    void invalidInputIsRefusedWithAGermanMessage() {
        final SettlementRuleRequest unknownType = new SettlementRuleRequest(null, "X", true, RuleMode.ADD, 10, List.of(),
                List.of(new ShopRequirement(99, 1, List.of(), false)), null, null);
        final SettlementRuleRequest unknownMapType = new SettlementRuleRequest(null, "X", true, RuleMode.ADD, 10,
                List.of(new RuleCondition(ConditionField.MAP_TYPE, "MOON")), List.of(), null, null);
        final SettlementRuleRequest twice = new SettlementRuleRequest(null, "X", true, RuleMode.ADD, 10, List.of(),
                List.of(new ShopRequirement(BANK, 1, List.of(), false), new ShopRequirement(BANK, 2, List.of(), false)), null, null);

        assertThatThrownBy(() -> interactor.create(unknownType)).hasMessageContaining("Ladentyp");
        assertThatThrownBy(() -> interactor.create(unknownMapType)).hasMessageContaining("Kartentyp");
        assertThatThrownBy(() -> interactor.create(twice)).hasMessageContaining("nur einmal");
    }

    @Test
    void foreignRuleIsNotFound() {
        final SettlementRule foreign = new SettlementRule();
        foreign.setOwnerId(OWNER + 1);
        foreign.setName("Fremd");
        final long id = gateway.save(foreign).getId();

        assertThatThrownBy(() -> interactor.delete(id)).isInstanceOf(NotFoundException.class);
    }

    /** Gateway for unit tests: keeps rules in memory and counts the version up like @Version. */
    private static final class InMemoryRuleGateway implements SettlementRuleGateway {

        private final Map<Long, SettlementRule> rules = new LinkedHashMap<>();
        private long nextId = 1;

        @Override
        public List<SettlementRule> findByOwner(long ownerId) {
            return rules.values().stream().filter(rule -> rule.getOwnerId() == ownerId).toList();
        }

        @Override
        public Optional<SettlementRule> findById(long id) {
            return Optional.ofNullable(rules.get(id));
        }

        @Override
        public SettlementRule save(SettlementRule rule) {
            if (rule.getId() == null) {
                rule.setId(nextId++);
                rule.setVersion(0L);
            } else {
                rule.setVersion(rule.getVersion() + 1);
            }
            rules.put(rule.getId(), rule);
            return rule;
        }

        @Override
        public void delete(SettlementRule rule) {
            rules.remove(rule.getId());
        }
    }
}
