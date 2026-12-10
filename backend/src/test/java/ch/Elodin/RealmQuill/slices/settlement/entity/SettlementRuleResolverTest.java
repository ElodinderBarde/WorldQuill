package ch.Elodin.RealmQuill.slices.settlement.entity;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThat;

class SettlementRuleResolverTest {

    private static final long BANK = 2;
    private static final long BOOKSHOP = 4;
    private static final long TAVERN = 1;
    private static final long CONFEDERATION = 1;
    private static final long AURELIA = 1;
    private static final long NORDMARK = 2;

    private final SettlementRuleResolver resolver = new SettlementRuleResolver();
    private final AtomicLong ids = new AtomicLong();

    private SettlementRule rule(String name, Long worldId, RuleMode mode, int priority, List<RuleCondition> conditions,
                                ShopRequirement... requirements) {
        final SettlementRule rule = new SettlementRule();
        rule.setId(ids.incrementAndGet());
        rule.setName(name);
        rule.setWorldId(worldId);
        rule.setActive(true);
        rule.setMode(mode);
        rule.setPriority(priority);
        rule.setConditions(conditions);
        rule.setShopRequirements(List.of(requirements));
        return rule;
    }

    private static RuleCondition city() {
        return new RuleCondition(ConditionField.PLACE_KIND, PlaceKind.CITY.name());
    }

    private static RuleCondition confederation() {
        return new RuleCondition(ConditionField.FACTION, String.valueOf(CONFEDERATION));
    }

    private static SettlementContext confederateCity() {
        return new SettlementContext(AURELIA, CONFEDERATION, PlaceKind.CITY, "CITY");
    }

    private RuleResolution resolve(SettlementContext context, SettlementRule... rules) {
        return resolver.resolve(List.of(rules), context, id -> "Typ " + id);
    }

    @Test
    void aureliaExampleGivesBanksAndThreeBookshops() {
        final SettlementRule aurelia = rule("Konföderierte Städte", AURELIA, RuleMode.ADD, 50, List.of(city(), confederation()),
                new ShopRequirement(BANK, 2, List.of("Pontisbank", "Konföderiertenbank"), false),
                new ShopRequirement(BOOKSHOP, 3, List.of("Der Lernende", "Der Wissende", "Der Lesende"), false));

        final RuleResolution result = resolve(confederateCity(), aurelia);

        assertThat(result.appliedRules()).containsExactly("Konföderierte Städte");
        assertThat(result.shops()).extracting(RuleResolution.RequiredShop::shopTypeId).containsExactly(BANK, BOOKSHOP);
        assertThat(result.shops().get(1).fixedNames()).containsExactly("Der Lernende", "Der Wissende", "Der Lesende");
    }

    @Test
    void conditionsOfDifferentFieldsMustAllFitAndTheWorldLimitsTheRule() {
        final SettlementRule aurelia = rule("Konföderierte Städte", AURELIA, RuleMode.ADD, 50, List.of(city(), confederation()),
                new ShopRequirement(BANK, 1, List.of(), false));

        assertThat(resolve(new SettlementContext(AURELIA, CONFEDERATION, PlaceKind.VILLAGE, null), aurelia).shops()).isEmpty();
        assertThat(resolve(new SettlementContext(AURELIA, 2L, PlaceKind.CITY, null), aurelia).shops()).isEmpty();
        assertThat(resolve(new SettlementContext(NORDMARK, CONFEDERATION, PlaceKind.CITY, null), aurelia).shops()).isEmpty();
    }

    @Test
    void conditionsOfTheSameFieldAreAlternatives() {
        final SettlementRule townOrVillage = rule("Wirtshaus", null, RuleMode.ADD, 50, List.of(city(),
                new RuleCondition(ConditionField.PLACE_KIND, PlaceKind.VILLAGE.name())), new ShopRequirement(TAVERN, 1, List.of(), false));

        assertThat(resolve(new SettlementContext(NORDMARK, null, PlaceKind.VILLAGE, null), townOrVillage).shops()).hasSize(1);
        assertThat(resolve(new SettlementContext(NORDMARK, null, PlaceKind.SITE, null), townOrVillage).shops()).isEmpty();
    }

    @Test
    void addRulesCombineHighestCountAndAllFixedNames() {
        final SettlementRule general = rule("Allgemein", null, RuleMode.ADD, 10, List.of(),
                new ShopRequirement(BOOKSHOP, 4, List.of(), false));
        final SettlementRule aurelia = rule("Aurelia", AURELIA, RuleMode.ADD, 50, List.of(),
                new ShopRequirement(BOOKSHOP, 3, List.of("Der Lernende"), false));

        final RuleResolution.RequiredShop bookshops = resolve(confederateCity(), general, aurelia).shops().getFirst();

        assertThat(bookshops.minCount()).isEqualTo(4);
        assertThat(bookshops.fixedNames()).containsExactly("Der Lernende");
        assertThat(bookshops.ruleNames()).containsExactly("Aurelia", "Allgemein");
    }

    @Test
    void overrideRuleReplacesTheOthersForItsShopType() {
        final SettlementRule general = rule("Allgemein", null, RuleMode.ADD, 90, List.of(),
                new ShopRequirement(BOOKSHOP, 5, List.of(), false), new ShopRequirement(TAVERN, 2, List.of(), false));
        final SettlementRule special = rule("Sonderfall", AURELIA, RuleMode.OVERRIDE, 10, List.of(),
                new ShopRequirement(BOOKSHOP, 1, List.of("Der Lesende"), false));

        final RuleResolution result = resolve(confederateCity(), general, special);

        assertThat(result.shops()).extracting(RuleResolution.RequiredShop::shopTypeId).containsExactly(BOOKSHOP, TAVERN);
        assertThat(result.shops().getFirst().minCount()).isEqualTo(1);
        assertThat(result.shops().getFirst().ruleNames()).containsExactly("Sonderfall");
    }

    @Test
    void forbiddenWinsOverDemandOnTheSameLevelAndNamesTheConflict() {
        final SettlementRule demand = rule("Banken", null, RuleMode.ADD, 50, List.of(), new ShopRequirement(BANK, 1, List.of(), false));
        final SettlementRule ban = rule("Keine Banken", null, RuleMode.ADD, 10, List.of(), new ShopRequirement(BANK, 0, List.of(), true));

        final RuleResolution result = resolve(confederateCity(), demand, ban);

        assertThat(result.shops()).isEmpty();
        assertThat(result.forbiddenTypeIds()).containsExactly(BANK);
        assertThat(result.conflicts()).singleElement().asString().contains("Banken", "Keine Banken");
    }

    @Test
    void inactiveRulesAndEmptyNotesAreIgnored() {
        final SettlementRule inactive = rule("Aus", null, RuleMode.ADD, 50, List.of(), new ShopRequirement(BANK, 1, List.of(), false));
        inactive.setActive(false);
        final SettlementRule note = rule("Hinweis", null, RuleMode.ADD, 50, List.of());
        note.setSpecialNote("  Der Hafen liegt im Osten. ");

        final RuleResolution result = resolve(confederateCity(), inactive, note);

        assertThat(result.appliedRules()).containsExactly("Hinweis");
        assertThat(result.specialNotes()).containsExactly("Hinweis: Der Hafen liegt im Osten.");
    }
}
