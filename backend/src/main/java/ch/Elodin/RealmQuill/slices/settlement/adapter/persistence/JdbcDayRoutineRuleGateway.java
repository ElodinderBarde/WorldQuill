package ch.Elodin.RealmQuill.slices.settlement.adapter.persistence;

import ch.Elodin.RealmQuill.slices.settlement.entity.DayRoutineRule;
import ch.Elodin.RealmQuill.slices.settlement.usecase.DayRoutineRuleGateway;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Arrays;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** Table day_routine_rule (V68); the times are stored as a comma list of TimeOfDay names. */
public class JdbcDayRoutineRuleGateway implements DayRoutineRuleGateway {

    private static final String SEPARATOR = ",";

    private final JdbcTemplate jdbc;

    public JdbcDayRoutineRuleGateway(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Map<Long, DayRoutineRule> findByOwner(long ownerId) {
        final Map<Long, DayRoutineRule> rules = new HashMap<>();
        jdbc.query("SELECT shop_type_id, work_times, guest_times, guest_weight FROM day_routine_rule WHERE owner_id = ?",
                row -> {
                    rules.put(row.getLong("shop_type_id"), new DayRoutineRule(times(row.getString("work_times")),
                            times(row.getString("guest_times")), row.getInt("guest_weight")));
                }, ownerId);
        return rules;
    }

    @Override
    public void save(long ownerId, long shopTypeId, DayRoutineRule rule) {
        // Delete and insert instead of an upsert: the same SQL on MySQL and in tests.
        delete(ownerId, shopTypeId);
        jdbc.update("INSERT INTO day_routine_rule (owner_id, shop_type_id, work_times, guest_times, guest_weight) VALUES (?, ?, ?, ?, ?)",
                ownerId, shopTypeId, text(rule.workTimes()), text(rule.guestTimes()), rule.guestWeight());
    }

    @Override
    public void delete(long ownerId, long shopTypeId) {
        jdbc.update("DELETE FROM day_routine_rule WHERE owner_id = ? AND shop_type_id = ?", ownerId, shopTypeId);
    }

    private static String text(Set<TimeOfDay> times) {
        return times.stream().sorted().map(TimeOfDay::name).collect(Collectors.joining(SEPARATOR));
    }

    // An unknown name (renamed enum value) is left out instead of breaking the whole list.
    private static Set<TimeOfDay> times(String text) {
        final Set<TimeOfDay> times = EnumSet.noneOf(TimeOfDay.class);
        if (text != null) {
            Arrays.stream(text.split(SEPARATOR)).map(String::strip)
                    .forEach(name -> Arrays.stream(TimeOfDay.values()).filter(time -> time.name().equals(name)).forEach(times::add));
        }
        return times;
    }
}
