package ch.Elodin.RealmQuill.slices.backup.framework.persistence;

import ch.Elodin.RealmQuill.slices.backup.usecase.BackupStore;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupTable;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.PreparedStatementCreator;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Backup rows over plain JDBC. Hibernate (and its owner filter) is not involved, so every query of an owned table
 * names the owner itself. Table and column names come from the schema in code and are checked against the
 * database before they become part of a statement.
 */
public class JdbcBackupStore implements BackupStore {

    private static final Pattern IDENTIFIER = Pattern.compile("[A-Za-z0-9_]+");
    // MySQL and MariaDB read this format for DATETIME and TIMESTAMP; it keeps the microseconds.
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.SSSSSS");
    private static final int IN_CHUNK = 500;
    private static final String NOT_NULL = "NO";

    private final JdbcTemplate jdbc;
    private final Map<String, Map<String, Boolean>> columnsByTable = new ConcurrentHashMap<>();

    public JdbcBackupStore(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public List<Map<String, Object>> ownedRows(BackupTable table, long ownerId) {
        return jdbc.query("SELECT * FROM " + quoted(table.name()) + " WHERE " + column(table, table.ownerColumn()) + " = ?"
                + orderByKey(table), (row, number) -> readRow(row), ownerId);
    }

    @Override
    public List<Map<String, Object>> rowsWhereIn(BackupTable table, String column, Collection<Object> values) {
        final List<Object> all = List.copyOf(values);
        final List<Map<String, Object>> rows = new ArrayList<>();
        for (int start = 0; start < all.size(); start += IN_CHUNK) {
            final List<Object> chunk = all.subList(start, Math.min(start + IN_CHUNK, all.size()));
            final String placeholders = chunk.stream().map(value -> "?").collect(Collectors.joining(", "));
            rows.addAll(jdbc.query("SELECT * FROM " + quoted(table.name()) + " WHERE " + column(table, column)
                    + " IN (" + placeholders + ")" + orderByKey(table), (row, number) -> readRow(row), chunk.toArray()));
        }
        return rows;
    }

    @Override
    public Set<String> columns(String table) {
        return Set.copyOf(columnInfo(table).keySet());
    }

    @Override
    public Set<String> requiredColumns(String table) {
        return columnInfo(table).entrySet().stream().filter(Map.Entry::getValue).map(Map.Entry::getKey)
                .collect(Collectors.toUnmodifiableSet());
    }

    @Override
    public long countOwned(BackupTable table, long ownerId) {
        final Long count = jdbc.queryForObject("SELECT COUNT(*) FROM " + quoted(table.name()) + " WHERE "
                + column(table, table.ownerColumn()) + " = ?", Long.class, ownerId);
        return count == null ? 0 : count;
    }

    @Override
    public List<String> ownedValues(BackupTable table, long ownerId, String column) {
        return jdbc.queryForList("SELECT " + column(table, column) + " FROM " + quoted(table.name()) + " WHERE "
                + column(table, table.ownerColumn()) + " = ?", String.class, ownerId);
    }

    @Override
    public Object insert(BackupTable table, Map<String, Object> row) {
        final List<String> names = List.copyOf(row.keySet());
        final String sql = "INSERT INTO " + quoted(table.name()) + " ("
                + names.stream().map(name -> column(table, name)).collect(Collectors.joining(", ")) + ") VALUES ("
                + names.stream().map(name -> "?").collect(Collectors.joining(", ")) + ")";
        final PreparedStatementCreator statement = connection -> bind(
                connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS), names.stream().map(row::get).toList());
        if (!table.hasKey()) {
            jdbc.update(statement);
            return null;
        }
        final KeyHolder keys = new GeneratedKeyHolder();
        jdbc.update(statement, keys);
        return Optional.ofNullable(keys.getKey()).map(Number::longValue)
                .orElseThrow(() -> new IllegalStateException(table.name() + ": no generated key"));
    }

    @Override
    public Optional<Object> findMatch(BackupTable table, long ownerId, Map<String, Object> matchValues) {
        final List<String> names = List.copyOf(matchValues.keySet());
        // <=> compares null with null as equal (MySQL and MariaDB).
        final String sql = "SELECT " + column(table, table.keyColumn()) + " FROM " + quoted(table.name()) + " WHERE "
                + column(table, table.ownerColumn()) + " = ?"
                + names.stream().map(name -> " AND " + column(table, name) + " <=> ?").collect(Collectors.joining())
                + " ORDER BY " + column(table, table.keyColumn()) + " LIMIT 1";
        final Object[] arguments = Stream.concat(Stream.of(ownerId), names.stream().map(matchValues::get)).toArray();
        return jdbc.query(sql, (row, number) -> row.getObject(1), arguments).stream().findFirst();
    }

    @Override
    public void update(BackupTable table, Object key, Map<String, Object> values) {
        final List<String> names = List.copyOf(values.keySet());
        final String sql = "UPDATE " + quoted(table.name()) + " SET "
                + names.stream().map(name -> column(table, name) + " = ?").collect(Collectors.joining(", "))
                + " WHERE " + column(table, table.keyColumn()) + " = ?";
        jdbc.update(sql, Stream.concat(names.stream().map(values::get), Stream.of(key)).toArray());
    }

    @Override
    public boolean isSharedRow(BackupTable table, Object key) {
        final Long count = jdbc.queryForObject("SELECT COUNT(*) FROM " + quoted(table.name()) + " WHERE "
                + column(table, table.keyColumn()) + " = ? AND " + column(table, table.ownerColumn()) + " IS NULL", Long.class, key);
        return count != null && count > 0;
    }

    private Map<String, Boolean> columnInfo(String table) {
        return columnsByTable.computeIfAbsent(identifier(table), name -> {
            final Map<String, Boolean> columns = new LinkedHashMap<>();
            jdbc.query("SELECT COLUMN_NAME, IS_NULLABLE FROM information_schema.COLUMNS "
                            + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION",
                    (ResultSet row) -> {
                        columns.put(row.getString(1), NOT_NULL.equals(row.getString(2)));
                    }, name);
            if (columns.isEmpty()) {
                throw new IllegalStateException("Unknown table " + name);
            }
            return Map.copyOf(columns);
        });
    }

    private String orderByKey(BackupTable table) {
        return table.hasKey() ? " ORDER BY " + column(table, table.keyColumn()) : "";
    }

    /** Quoted column name; refuses names that the table does not have. */
    private String column(BackupTable table, String name) {
        if (!columnInfo(table.name()).containsKey(name)) {
            throw new IllegalArgumentException(table.name() + " has no column " + name);
        }
        return quoted(name);
    }

    private static String quoted(String name) {
        return "`" + identifier(name) + "`";
    }

    private static String identifier(String name) {
        if (name == null || !IDENTIFIER.matcher(name).matches()) {
            throw new IllegalArgumentException("Invalid name: " + name);
        }
        return name;
    }

    private static PreparedStatement bind(PreparedStatement statement, List<Object> values) throws SQLException {
        for (int index = 0; index < values.size(); ++index) {
            statement.setObject(index + 1, values.get(index));
        }
        return statement;
    }

    private static Map<String, Object> readRow(ResultSet row) throws SQLException {
        final ResultSetMetaData meta = row.getMetaData();
        final Map<String, Object> values = new LinkedHashMap<>();
        for (int index = 1; index <= meta.getColumnCount(); ++index) {
            values.put(meta.getColumnLabel(index), jsonValue(row.getObject(index), meta.getTableName(index)));
        }
        return values;
    }

    // Date and time as text, so the archive does not depend on the JSON settings and the import can send it back as is.
    private static Object jsonValue(Object value, String table) {
        return switch (value) {
            case null -> null;
            case LocalDateTime dateTime -> DATE_TIME.format(dateTime);
            case java.sql.Timestamp timestamp -> DATE_TIME.format(timestamp.toLocalDateTime());
            case LocalDate date -> date.toString();
            case java.sql.Date date -> date.toLocalDate().toString();
            case LocalTime time -> time.toString();
            case java.sql.Time time -> time.toLocalTime().toString();
            case byte[] bytes -> throw new IllegalStateException(table + ": binary columns are not part of a backup");
            default -> value;
        };
    }
}
