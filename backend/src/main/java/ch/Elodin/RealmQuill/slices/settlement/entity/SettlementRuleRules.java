package ch.Elodin.RealmQuill.slices.settlement.entity;

import java.util.List;
import java.util.Set;

/** Checks of the user input for a rule. Messages are German, the user sees them. */
public final class SettlementRuleRules {

    public static final int MIN_PRIORITY = 0;
    public static final int MAX_PRIORITY = 100;
    public static final int DEFAULT_PRIORITY = 50;
    public static final int MAX_SHOP_COUNT = 20;
    public static final int MAX_FIXED_NAME_LENGTH = 80;
    public static final int MAX_CONDITIONS = 30;
    public static final int MAX_REQUIREMENTS = 40;

    private SettlementRuleRules() {
    }

    public static String validName(String name) {
        final String trimmed = name == null ? "" : name.strip();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Regel braucht einen Namen.");
        }
        if (trimmed.length() > SettlementRule.MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist länger als " + SettlementRule.MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    public static int validPriority(Integer priority) {
        if (priority == null) {
            return DEFAULT_PRIORITY;
        }
        if (priority < MIN_PRIORITY || priority > MAX_PRIORITY) {
            throw new IllegalArgumentException("Die Priorität liegt zwischen " + MIN_PRIORITY + " und " + MAX_PRIORITY + ".");
        }
        return priority;
    }

    public static String validNote(String note) {
        final String trimmed = note == null ? "" : note.strip();
        if (trimmed.length() > SettlementRule.MAX_NOTE_LENGTH) {
            throw new IllegalArgumentException("Die Spezialregel ist länger als " + SettlementRule.MAX_NOTE_LENGTH + " Zeichen.");
        }
        return trimmed.isEmpty() ? null : trimmed;
    }

    public static List<RuleCondition> validConditions(List<RuleCondition> conditions) {
        final List<RuleCondition> list = conditions == null ? List.of() : conditions;
        if (list.size() > MAX_CONDITIONS) {
            throw new IllegalArgumentException("Eine Regel hat höchstens " + MAX_CONDITIONS + " Bedingungen.");
        }
        return list.stream().map(SettlementRuleRules::validCondition).distinct().toList();
    }

    private static RuleCondition validCondition(RuleCondition condition) {
        if (condition == null || condition.field() == null || condition.value() == null || condition.value().isBlank()) {
            throw new IllegalArgumentException("Jede Bedingung braucht ein Feld und einen Wert.");
        }
        final String value = condition.value().strip();
        switch (condition.field()) {
            case FACTION -> requireNumber(value);
            case PLACE_KIND -> requireEnum(PlaceKind.class, value);
            case MAP_TYPE -> { /* map types are checked by the interactor, they belong to the map slice */ }
        }
        return new RuleCondition(condition.field(), value);
    }

    /**
     * @param knownShopTypeIds the shop types of the catalog; an unknown id is refused
     */
    public static List<ShopRequirement> validRequirements(List<ShopRequirement> requirements, Set<Long> knownShopTypeIds) {
        final List<ShopRequirement> list = requirements == null ? List.of() : requirements;
        if (list.size() > MAX_REQUIREMENTS) {
            throw new IllegalArgumentException("Eine Regel hat höchstens " + MAX_REQUIREMENTS + " Läden.");
        }
        if (list.stream().map(ShopRequirement::shopTypeId).distinct().count() != list.size()) {
            throw new IllegalArgumentException("Jeder Ladentyp darf in einer Regel nur einmal vorkommen.");
        }
        return list.stream().map(requirement -> validRequirement(requirement, knownShopTypeIds)).toList();
    }

    private static ShopRequirement validRequirement(ShopRequirement requirement, Set<Long> knownShopTypeIds) {
        if (requirement == null || !knownShopTypeIds.contains(requirement.shopTypeId())) {
            throw new IllegalArgumentException("Der Ladentyp ist unbekannt.");
        }
        if (requirement.forbidden()) {
            return new ShopRequirement(requirement.shopTypeId(), 0, List.of(), true);
        }
        final List<String> names = requirement.fixedNames().stream().map(name -> name == null ? "" : name.strip())
                .filter(name -> !name.isEmpty()).distinct().toList();
        if (names.stream().anyMatch(name -> name.length() > MAX_FIXED_NAME_LENGTH)) {
            throw new IllegalArgumentException("Ein fester Name ist länger als " + MAX_FIXED_NAME_LENGTH + " Zeichen.");
        }
        final int minCount = Math.max(requirement.minCount(), names.size());
        if (minCount < 1 || minCount > MAX_SHOP_COUNT) {
            throw new IllegalArgumentException("Die Anzahl liegt zwischen 1 und " + MAX_SHOP_COUNT + ".");
        }
        return new ShopRequirement(requirement.shopTypeId(), minCount, names, false);
    }

    private static void requireNumber(String value) {
        try {
            Long.parseLong(value);
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("Die Fraktion ist ungültig: " + value);
        }
    }

    private static <E extends Enum<E>> void requireEnum(Class<E> type, String value) {
        try {
            Enum.valueOf(type, value);
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Der Wert ist ungültig: " + value);
        }
    }
}
