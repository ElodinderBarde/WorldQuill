package ch.Elodin.RealmQuill.slices.auth.adapter.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.LoginAttempt;
import ch.Elodin.RealmQuill.slices.auth.entity.LoginOutcome;
import ch.Elodin.RealmQuill.slices.auth.usecase.LoginAttemptGateway;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

/** Table login_attempt through JDBC: the log has no owner (no tenant filter) and no entity relations. */
@Component
public class JdbcLoginAttemptGateway implements LoginAttemptGateway {

    private static final String FAILURE = "'" + LoginOutcome.WRONG_CREDENTIALS.name() + "'";
    private static final String RESET = "('" + LoginOutcome.SUCCESS.name() + "', '" + LoginOutcome.UNLOCKED.name() + "')";
    private static final String FAILED = "outcome NOT IN " + RESET;
    /** Time of the last success or unlock of the name of row a; the failures before it do not count. */
    private static final String AFTER_RESET = "a.attempted_at > COALESCE((SELECT MAX(b.attempted_at) FROM login_attempt b"
            + " WHERE b.username = a.username AND b.outcome IN " + RESET + "), TIMESTAMP('1970-01-01'))";

    private static final RowMapper<LoginAttempt> ROW = (rs, rowNum) -> new LoginAttempt(
            rs.getLong("id"), rs.getTimestamp("attempted_at").toInstant(), rs.getString("username"),
            rs.getObject("user_id", Long.class), LoginOutcome.valueOf(rs.getString("outcome")), rs.getString("ip"),
            rs.getString("browser"));

    private final NamedParameterJdbcTemplate jdbc;

    public JdbcLoginAttemptGateway(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void save(LoginAttempt attempt) {
        jdbc.update("INSERT INTO login_attempt (attempted_at, username, user_id, outcome, ip, browser)"
                        + " VALUES (:time, :username, :userId, :outcome, :ip, :browser)",
                new MapSqlParameterSource()
                        .addValue("time", Timestamp.from(attempt.attemptedAt()))
                        .addValue("username", attempt.username())
                        .addValue("userId", attempt.userId())
                        .addValue("outcome", attempt.outcome().name())
                        .addValue("ip", attempt.ip())
                        .addValue("browser", attempt.browser()));
    }

    @Override
    public int countNameFailuresSince(String username, Instant since) {
        return count("SELECT COUNT(*) FROM login_attempt a WHERE a.username = :username AND a.outcome = " + FAILURE
                + " AND a.attempted_at >= :since AND " + AFTER_RESET,
                new MapSqlParameterSource("username", username).addValue("since", Timestamp.from(since)));
    }

    @Override
    public int countIpFailuresSince(String ip, Instant since) {
        return count("SELECT COUNT(*) FROM login_attempt WHERE ip = :ip AND outcome = " + FAILURE + " AND attempted_at >= :since",
                new MapSqlParameterSource("ip", ip).addValue("since", Timestamp.from(since)));
    }

    @Override
    public int countFailuresSince(Instant since) {
        return count("SELECT COUNT(*) FROM login_attempt WHERE " + FAILED + " AND attempted_at >= :since",
                new MapSqlParameterSource("since", Timestamp.from(since)));
    }

    @Override
    public List<String> namesWithFailures(Instant since, int minFailures) {
        return jdbc.queryForList("SELECT a.username FROM login_attempt a WHERE a.outcome = " + FAILURE
                        + " AND a.attempted_at >= :since AND " + AFTER_RESET
                        + " GROUP BY a.username HAVING COUNT(*) >= :min ORDER BY a.username",
                new MapSqlParameterSource("since", Timestamp.from(since)).addValue("min", minFailures), String.class);
    }

    @Override
    public List<LoginAttempt> newest(int limit, boolean failedOnly) {
        return jdbc.query("SELECT * FROM login_attempt" + (failedOnly ? " WHERE " + FAILED : "")
                + " ORDER BY attempted_at DESC, id DESC LIMIT :limit", new MapSqlParameterSource("limit", limit), ROW);
    }

    @Override
    public int deleteBefore(Instant time) {
        return jdbc.update("DELETE FROM login_attempt WHERE attempted_at < :time",
                new MapSqlParameterSource("time", Timestamp.from(time)));
    }

    private int count(String sql, MapSqlParameterSource parameters) {
        final Integer count = jdbc.queryForObject(sql, parameters, Integer.class);
        return count == null ? 0 : count;
    }
}
