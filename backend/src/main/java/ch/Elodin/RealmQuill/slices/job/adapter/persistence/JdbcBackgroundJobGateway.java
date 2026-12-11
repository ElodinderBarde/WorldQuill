package ch.Elodin.RealmQuill.slices.job.adapter.persistence;

import ch.Elodin.RealmQuill.slices.job.entity.BackgroundJob;
import ch.Elodin.RealmQuill.slices.job.entity.JobStatus;
import ch.Elodin.RealmQuill.slices.job.usecase.BackgroundJobGateway;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.sql.Types;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Queue in the table background_job (V64). Plain JDBC: outside of a transaction every statement commits at once,
 * and claimNext takes a job with a conditional UPDATE, so two backends never run the same job.
 */
public class JdbcBackgroundJobGateway implements BackgroundJobGateway {

    private static final String COLUMNS = "id, owner_id, kind, subject_id, status, payload, result, error_message, "
            + "progress_done, progress_total, attempts, created_at, started_at, finished_at";
    private static final String QUEUED = JobStatus.QUEUED.name();
    private static final String RUNNING = JobStatus.RUNNING.name();
    /** Another backend can take the chosen job first; then the next candidate. */
    private static final int CLAIM_TRIES = 3;

    private static final String INSERT = "INSERT INTO background_job (owner_id, kind, subject_id, status, payload, created_at) "
            + "VALUES (?, ?, ?, ?, ?, ?)";
    private static final String NEXT_CANDIDATE = "SELECT j.id FROM background_job j WHERE j.status = ? AND NOT EXISTS ("
            + "SELECT 1 FROM background_job r WHERE r.owner_id = j.owner_id AND r.status = ?) ORDER BY j.id LIMIT 1";
    private static final String TAKE = "UPDATE background_job SET status = ?, started_at = ?, heartbeat_at = ?, "
            + "attempts = attempts + 1, progress_done = 0 WHERE id = ? AND status = ?";

    private static final RowMapper<BackgroundJob> ROW = (ResultSet row, int number) -> new BackgroundJob(
            row.getLong("id"),
            row.getLong("owner_id"),
            row.getString("kind"),
            nullableLong(row, "subject_id"),
            JobStatus.valueOf(row.getString("status")),
            row.getString("payload"),
            row.getString("result"),
            row.getString("error_message"),
            row.getInt("progress_done"),
            row.getInt("progress_total"),
            row.getInt("attempts"),
            instant(row, "created_at"),
            instant(row, "started_at"),
            instant(row, "finished_at"));

    private final JdbcTemplate jdbc;

    public JdbcBackgroundJobGateway(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public long create(long ownerId, String kind, Long subjectId, String payload, Instant now) {
        final KeyHolder keys = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            final PreparedStatement statement = connection.prepareStatement(INSERT, Statement.RETURN_GENERATED_KEYS);
            statement.setLong(1, ownerId);
            statement.setString(2, kind);
            if (subjectId == null) {
                statement.setNull(3, Types.BIGINT);
            } else {
                statement.setLong(3, subjectId);
            }
            statement.setString(4, QUEUED);
            statement.setString(5, payload);
            statement.setTimestamp(6, Timestamp.from(now));
            return statement;
        }, keys);
        return Objects.requireNonNull(keys.getKey(), "Keine Id fuer den neuen Auftrag").longValue();
    }

    @Override
    public Optional<BackgroundJob> findById(long id) {
        return jdbc.query("SELECT " + COLUMNS + " FROM background_job WHERE id = ?", ROW, id).stream().findFirst();
    }

    @Override
    public List<BackgroundJob> findRecent(long ownerId, String kind, Long subjectId, Instant finishedAfter, int limit) {
        final StringBuilder sql = new StringBuilder("SELECT " + COLUMNS + " FROM background_job WHERE owner_id = ?");
        final List<Object> arguments = new ArrayList<>(List.of(ownerId));
        if (kind != null) {
            sql.append(" AND kind = ?");
            arguments.add(kind);
        }
        if (subjectId != null) {
            sql.append(" AND subject_id = ?");
            arguments.add(subjectId);
        }
        sql.append(" AND (status IN (?, ?) OR finished_at >= ?) ORDER BY id DESC LIMIT ?");
        arguments.addAll(List.of(QUEUED, RUNNING, Timestamp.from(finishedAfter), limit));
        return jdbc.query(sql.toString(), ROW, arguments.toArray());
    }

    @Override
    public boolean existsActive(String kind, long subjectId) {
        final Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM background_job WHERE kind = ? AND subject_id = ? "
                + "AND status IN (?, ?)", Integer.class, kind, subjectId, QUEUED, RUNNING);
        return count != null && count > 0;
    }

    @Override
    public Optional<BackgroundJob> claimNext(Instant now) {
        for (int attempt = 0; attempt < CLAIM_TRIES; ++attempt) {
            final Optional<Long> candidate = jdbc.queryForList(NEXT_CANDIDATE, Long.class, QUEUED, RUNNING).stream().findFirst();
            if (candidate.isEmpty()) {
                return Optional.empty();
            }
            final Timestamp time = Timestamp.from(now);
            if (jdbc.update(TAKE, RUNNING, time, time, candidate.get(), QUEUED) == 1) {
                return findById(candidate.get());
            }
        }
        return Optional.empty();
    }

    @Override
    public int countQueuedBefore(long id) {
        final Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM background_job WHERE status = ? AND id < ?",
                Integer.class, QUEUED, id);
        return count == null ? 0 : count;
    }

    @Override
    public void reportProgress(long id, int done, int total, Instant now) {
        jdbc.update("UPDATE background_job SET progress_done = ?, progress_total = ?, heartbeat_at = ? WHERE id = ?",
                done, total, Timestamp.from(now), id);
    }

    @Override
    public void finish(long id, String result, Instant now) {
        jdbc.update("UPDATE background_job SET status = ?, result = ?, error_message = NULL, finished_at = ?, "
                + "progress_done = progress_total WHERE id = ?", JobStatus.DONE.name(), result, Timestamp.from(now), id);
    }

    @Override
    public void fail(long id, String message, Instant now) {
        jdbc.update("UPDATE background_job SET status = ?, error_message = ?, finished_at = ? WHERE id = ?",
                JobStatus.FAILED.name(), message, Timestamp.from(now), id);
    }

    @Override
    public void requeue(long id) {
        jdbc.update("UPDATE background_job SET status = ?, error_message = NULL, finished_at = NULL WHERE id = ?", QUEUED, id);
    }

    @Override
    public List<Long> findStale(Instant staleBefore) {
        return jdbc.queryForList("SELECT id FROM background_job WHERE status = ? AND heartbeat_at < ?", Long.class,
                RUNNING, Timestamp.from(staleBefore));
    }

    @Override
    public int deleteFinishedBefore(Instant before) {
        return jdbc.update("DELETE FROM background_job WHERE status IN (?, ?) AND finished_at < ?",
                JobStatus.DONE.name(), JobStatus.FAILED.name(), Timestamp.from(before));
    }

    private static Long nullableLong(ResultSet row, String column) throws SQLException {
        final long value = row.getLong(column);
        return row.wasNull() ? null : value;
    }

    private static Instant instant(ResultSet row, String column) throws SQLException {
        final Timestamp value = row.getTimestamp(column);
        return value == null ? null : value.toInstant();
    }
}
