package ch.Elodin.RealmQuill.slices.settlement.entity;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Combines the rules that fit a place. Per shop type:
 * - When OVERRIDE rules name it, only the OVERRIDE rule with the highest priority counts.
 * - Otherwise all ADD rules combine: the highest minimum count wins, the fixed names add up.
 * - A forbidding rule wins over a demanding rule of the same level; the result names the conflict.
 */
public class SettlementRuleResolver {

    private static final Comparator<SettlementRule> HIGHEST_PRIORITY_FIRST =
            Comparator.comparingInt(SettlementRule::getPriority).reversed()
                    .thenComparing(SettlementRule::getId, Comparator.nullsLast(Comparator.naturalOrder()));

    public RuleResolution resolve(List<SettlementRule> rules, SettlementContext context, Function<Long, String> shopTypeName) {
        final List<SettlementRule> fitting = rules.stream()
                .filter(rule -> fits(rule, context))
                .sorted(HIGHEST_PRIORITY_FIRST)
                .toList();

        final Map<Long, List<Demand>> demandsByType = new LinkedHashMap<>();
        fitting.forEach(rule -> rule.getShopRequirements().forEach(requirement ->
                demandsByType.computeIfAbsent(requirement.shopTypeId(), id -> new ArrayList<>())
                        .add(new Demand(rule, requirement))));

        final List<RuleResolution.RequiredShop> shops = new ArrayList<>();
        final List<Long> forbidden = new ArrayList<>();
        final List<String> conflicts = new ArrayList<>();
        demandsByType.forEach((typeId, demands) -> {
            final List<Demand> counting = counting(demands);
            final List<Demand> forbidding = counting.stream().filter(demand -> demand.requirement().forbidden()).toList();
            if (forbidding.isEmpty()) {
                shops.add(combine(typeId, counting));
                return;
            }
            forbidden.add(typeId);
            counting.stream().filter(demand -> !demand.requirement().forbidden()).findFirst().ifPresent(demand ->
                    conflicts.add("«" + demand.rule().getName() + "» verlangt " + shopTypeName.apply(typeId)
                            + ", «" + forbidding.getFirst().rule().getName() + "» verbietet es. Das Verbot gilt."));
        });

        final List<String> notes = fitting.stream()
                .filter(rule -> rule.getSpecialNote() != null && !rule.getSpecialNote().isBlank())
                .map(rule -> rule.getName() + ": " + rule.getSpecialNote().strip())
                .toList();
        return new RuleResolution(shops, forbidden, notes, fitting.stream().map(SettlementRule::getName).toList(), conflicts);
    }

    public boolean fits(SettlementRule rule, SettlementContext context) {
        if (!rule.isActive()) {
            return false;
        }
        if (rule.getWorldId() != null && !rule.getWorldId().equals(context.worldId())) {
            return false;
        }
        final Map<ConditionField, Set<String>> valuesByField = rule.getConditions().stream()
                .collect(Collectors.groupingBy(RuleCondition::field, Collectors.mapping(RuleCondition::value, Collectors.toSet())));
        return valuesByField.entrySet().stream()
                .allMatch(entry -> entry.getValue().contains(valueOf(entry.getKey(), context)));
    }

    private static String valueOf(ConditionField field, SettlementContext context) {
        return switch (field) {
            case FACTION -> context.factionId() == null ? null : String.valueOf(context.factionId());
            case PLACE_KIND -> context.placeKind() == null ? null : context.placeKind().name();
            case MAP_TYPE -> context.mapType();
        };
    }

    /** OVERRIDE rules replace the others: only the first (highest priority) counts. */
    private static List<Demand> counting(List<Demand> demands) {
        return demands.stream()
                .filter(demand -> demand.rule().getMode() == RuleMode.OVERRIDE)
                .findFirst()
                .map(List::of)
                .orElse(demands);
    }

    private static RuleResolution.RequiredShop combine(long typeId, List<Demand> demands) {
        final Set<String> names = new LinkedHashSet<>();
        demands.forEach(demand -> demand.requirement().fixedNames().stream()
                .map(String::strip).filter(name -> !name.isEmpty()).forEach(names::add));
        final int minCount = Math.max(names.size(),
                demands.stream().mapToInt(demand -> demand.requirement().minCount()).max().orElse(0));
        final List<String> ruleNames = demands.stream().map(demand -> demand.rule().getName())
                .filter(Objects::nonNull).distinct().toList();
        return new RuleResolution.RequiredShop(typeId, minCount, List.copyOf(names), ruleNames);
    }

    private record Demand(SettlementRule rule, ShopRequirement requirement) {
    }
}
