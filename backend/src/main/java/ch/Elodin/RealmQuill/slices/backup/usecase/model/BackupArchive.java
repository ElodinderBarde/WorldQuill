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
 */
public record BackupArchive(int formatVersion, String createdAt, Map<String, List<Map<String, Object>>> rows,
                            Map<String, StoredImage> images, Map<String, String> markdown) {

    public static final int FORMAT_VERSION = 1;

    public BackupArchive {
        // Keeps the table order of the schema (manifest and ZIP follow it).
        rows = Collections.unmodifiableMap(new LinkedHashMap<>(rows));
        images = Map.copyOf(images);
        markdown = Map.copyOf(markdown);
    }

    public List<Map<String, Object>> rowsOf(String table) {
        return rows.getOrDefault(table, List.of());
    }
}
