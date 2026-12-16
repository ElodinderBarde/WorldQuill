package ch.Elodin.RealmQuill.slices.notes.adapter.persistence;

import ch.Elodin.RealmQuill.slices.notes.usecase.NoteImageReferences;

import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Searches the embedding "![[name]]" or "![[name|width]]" in the notes and in the notes of the trash of the user.
 * Plain SQL: the notes have no tenant column, so every query restricts the user itself. Only a count leaves the
 * database.
 */
public class JdbcNoteImageReferences implements NoteImageReferences {

    private static final String NOTES = "SELECT COUNT(*) FROM worldnotes_note WHERE user_id = ?"
            + " AND (INSTR(content, ?) > 0 OR INSTR(content, ?) > 0)";
    private static final String TRASH = "SELECT COUNT(*) FROM notes_trash_item WHERE user_id = ?"
            + " AND (INSTR(payload, ?) > 0 OR INSTR(payload, ?) > 0)";

    private final JdbcTemplate jdbc;

    public JdbcNoteImageReferences(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public boolean isReferenced(long ownerId, String fileName) {
        final String plain = "![[" + fileName + "]]";
        final String withWidth = "![[" + fileName + "|";
        return count(NOTES, ownerId, plain, withWidth) > 0 || count(TRASH, ownerId, plain, withWidth) > 0;
    }

    private long count(String sql, long ownerId, String plain, String withWidth) {
        final Long value = jdbc.queryForObject(sql, Long.class, ownerId, plain, withWidth);
        return value == null ? 0 : value;
    }
}
