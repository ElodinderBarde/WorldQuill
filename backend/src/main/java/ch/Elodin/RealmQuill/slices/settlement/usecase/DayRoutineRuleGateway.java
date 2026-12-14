package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.entity.DayRoutineRule;

import java.util.Map;

/** Port: own day routines of a user per shop type (table day_routine_rule). Without own rule the default applies. */
public interface DayRoutineRuleGateway {

    /** Own rules by shop type id. */
    Map<Long, DayRoutineRule> findByOwner(long ownerId);

    /** Creates or replaces the own rule of the shop type. */
    void save(long ownerId, long shopTypeId, DayRoutineRule rule);

    void delete(long ownerId, long shopTypeId);
}
