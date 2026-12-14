package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.slices.map.usecase.DayRoutineRules;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopRoutine;
import ch.Elodin.RealmQuill.slices.settlement.usecase.DayRoutineRuleInteractor;

import java.util.Map;
import java.util.stream.Collectors;

/** Day routines of the shop types from the settlement rules (list "Tagesablauf": own rule or default of the code). */
public class SettlementDayRoutineRules implements DayRoutineRules {

    private final DayRoutineRuleInteractor rules;

    public SettlementDayRoutineRules(DayRoutineRuleInteractor rules) {
        this.rules = rules;
    }

    @Override
    public Map<Long, ShopRoutine> byShopType() {
        return rules.rulesByShopType().entrySet().stream().collect(Collectors.toMap(Map.Entry::getKey,
                entry -> new ShopRoutine(entry.getValue().workTimes(), entry.getValue().guestTimes(), entry.getValue().guestWeight())));
    }
}
