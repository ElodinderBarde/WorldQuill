package ch.Elodin.RealmQuill.slices.backup.usecase;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Readable copy of the notes for the backup: one Markdown file per note, in the folder tree of the notes area.
 * Only for people (open the ZIP, read a note); the import uses the JSON data.
 */
public class NotesMarkdown {

    static final String FOLDER_TABLE = "worldnotes_folder";
    static final String NOTE_TABLE = "worldnotes_note";
    private static final String ROOT = "notes";
    private static final String EXTENSION = ".md";
    // Characters that Windows, macOS or ZIP tools refuse in a file name.
    private static final String UNSAFE_CHARACTERS = "[\\\\/:*?\"<>|\\p{Cntrl}]";
    private static final int MAX_NAME_LENGTH = 80;
    // Guards against a parent loop in broken data.
    private static final int MAX_DEPTH = 32;

    /** @return Markdown text per file path, e.g. "notes/Welt/Städte/Nullstadt.md" */
    public Map<String, String> render(Map<String, List<Map<String, Object>>> rows) {
        final Map<Object, Map<String, Object>> folders = rows.getOrDefault(FOLDER_TABLE, List.of()).stream()
                .collect(Collectors.toMap(folder -> folder.get("id"), Function.identity(), (first, second) -> first, HashMap::new));
        final Map<String, String> files = new LinkedHashMap<>();
        rows.getOrDefault(NOTE_TABLE, List.of()).forEach(note -> {
            final String directory = ROOT + folderPath(note.get("folder_id"), folders, 0);
            final String title = text(note.get("title"), "Notiz " + note.get("id"));
            files.put(uniquePath(files, directory + "/" + safeName(title)), "# " + title + "\n\n" + text(note.get("content"), ""));
        });
        return files;
    }

    private String folderPath(Object folderId, Map<Object, Map<String, Object>> folders, int depth) {
        final Optional<Map<String, Object>> folder = Optional.ofNullable(folderId).map(folders::get);
        if (folder.isEmpty() || depth >= MAX_DEPTH) {
            return "";
        }
        final String name = text(folder.get().get("name"), "Ordner " + folderId);
        return folderPath(folder.get().get("parent_id"), folders, depth + 1) + "/" + safeName(name);
    }

    private static String uniquePath(Map<String, String> files, String base) {
        String path = base + EXTENSION;
        int number = 1;
        while (files.containsKey(path)) {
            ++number;
            path = base + " (" + number + ")" + EXTENSION;
        }
        return path;
    }

    private static String safeName(String name) {
        final String safe = name.replaceAll(UNSAFE_CHARACTERS, "_").strip();
        final String shortened = safe.length() > MAX_NAME_LENGTH ? safe.substring(0, MAX_NAME_LENGTH).strip() : safe;
        return shortened.isEmpty() || shortened.startsWith(".") ? "_" + shortened : shortened;
    }

    private static String text(Object value, String fallback) {
        final String text = Objects.toString(value, "").strip();
        return text.isEmpty() ? fallback : text;
    }
}
