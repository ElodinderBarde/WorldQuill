package ch.Elodin.RealmQuill.slices.admin.adapter.persistence;

import ch.Elodin.RealmQuill.core.usecase.lookup.SharedListEntryInfo;
import ch.Elodin.RealmQuill.core.usecase.lookup.SharedListVisibility;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Table shared_list_entry (V63). Plain SQL: the 24 lists share one table, keyed by the name of the list. */
public class JdbcSharedListVisibility implements SharedListVisibility {

    private static final String HIDDEN_FOR_USER = """
            SELECT entry_id FROM shared_list_entry
            WHERE list_key = ? AND hidden = TRUE AND (created_by IS NULL OR created_by <> ?)""";
    private static final String RECORD_CREATED = """
            INSERT INTO shared_list_entry (list_key, entry_id, created_by, hidden) VALUES (?, ?, ?, FALSE)
            ON DUPLICATE KEY UPDATE created_by = ?, hidden = FALSE""";
    private static final String INFO = """
            SELECT e.entry_id, e.created_by, u.username, e.hidden FROM shared_list_entry e
            LEFT JOIN app_users u ON u.id = e.created_by
            WHERE e.list_key = ?""";
    private static final String SET_HIDDEN = """
            INSERT INTO shared_list_entry (list_key, entry_id, created_by, hidden) VALUES (?, ?, NULL, ?)
            ON DUPLICATE KEY UPDATE hidden = ?""";
    private static final String FORGET = "DELETE FROM shared_list_entry WHERE list_key = ? AND entry_id = ?";

    private final JdbcTemplate jdbc;
    private final CurrentUserGateway currentUser;

    public JdbcSharedListVisibility(JdbcTemplate jdbc, CurrentUserGateway currentUser) {
        this.jdbc = jdbc;
        this.currentUser = currentUser;
    }

    @Override
    public Set<Integer> hiddenForCurrentUser(String listKey) {
        return new HashSet<>(jdbc.queryForList(HIDDEN_FOR_USER, Integer.class, listKey, currentUser.currentUser().getId()));
    }

    @Override
    public void recordCreated(String listKey, int entryId) {
        final Long userId = currentUser.currentUser().getId();
        jdbc.update(RECORD_CREATED, listKey, entryId, userId, userId);
    }

    @Override
    public Map<Integer, SharedListEntryInfo> infoOf(String listKey) {
        final Map<Integer, SharedListEntryInfo> infos = new HashMap<>();
        jdbc.query(INFO, row -> {
            infos.put(row.getInt("entry_id"), new SharedListEntryInfo(row.getObject("created_by", Long.class),
                    row.getString("username"), row.getBoolean("hidden")));
        }, listKey);
        return infos;
    }

    @Override
    public void setHidden(String listKey, int entryId, boolean hidden) {
        jdbc.update(SET_HIDDEN, listKey, entryId, hidden, hidden);
    }

    @Override
    public void forget(String listKey, int entryId) {
        jdbc.update(FORGET, listKey, entryId);
    }
}
