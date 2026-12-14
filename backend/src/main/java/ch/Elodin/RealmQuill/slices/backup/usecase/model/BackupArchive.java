package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Content of a backup file.
 *
 * @param formatVersion version of the file format; the import refuses newer versions
 * @param createdAt     time of the export (ISO-8601)
 * @param rows          rows per table, without owner column
 * @param images        stored images by their old key
 * @param markdown      readable copy of the notes by file path; only for people, the import ignores it
 * @param files         stored files of the Map Maker by their old key (since format version 2)
 */
public record BackupArchive(int formatVersion, String createdAt, Map<String, List<Map<String, Object>>> rows,
                            Map<String, StoredImage> images, Map<String, String> markdown, Map<String, BackupFile> files) {

    /** 2: Map Maker tables and their files. An older server refuses such a file instead of losing the maps. */
    public static final int FORMAT_VERSION = 2;

    public BackupArchive {
        // Keeps the table order of the schema (manifest and ZIP follow it).
        rows = Collections.unmodifiableMap(new LinkedHashMap<>(rows));
        images = Map.copyOf(images);
        markdown = Map.copyOf(markdown);
        files = Map.copyOf(files);
    }

    /** Archive without files (format version 1, or a user without maps). */
    public BackupArchive(int formatVersion, String createdAt, Map<String, List<Map<String, Object>>> rows,
                         Map<String, StoredImage> images, Map<String, String> markdown) {
        this(formatVersion, createdAt, rows, images, markdown, Map.of());
    }

    public List<Map<String, Object>> rowsOf(String table) {
        return rows.getOrDefault(table, List.of());
    }
}
