package ch.Elodin.RealmQuill.slices.backup.usecase;

import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

class NotesMarkdownTest {

    private final NotesMarkdown markdown = new NotesMarkdown();

    @Test
    void notesStandInTheirFolderTree_withSafeAndUniqueFileNames() {
        final Map<String, String> files = markdown.render(Map.of(
                NotesMarkdown.FOLDER_TABLE, List.of(folder(1, "Welt", null), folder(2, "Städte", 1)),
                NotesMarkdown.NOTE_TABLE, List.of(
                        note(10, "Nullstadt", 2, "Hafenstadt"),
                        note(11, "Nullstadt", 2, "zweite"),
                        note(12, "A/B: C?", null, null),
                        note(13, " ", 99, "ohne Titel"))));

        assertEquals(Set.of("notes/Welt/Städte/Nullstadt.md", "notes/Welt/Städte/Nullstadt (2).md",
                "notes/A_B_ C_.md", "notes/Notiz 13.md"), files.keySet());
        assertEquals("# Nullstadt\n\nHafenstadt", files.get("notes/Welt/Städte/Nullstadt.md"));
    }

    @Test
    void aParentLoopInBrokenData_doesNotHang() {
        final Map<String, String> files = markdown.render(Map.of(
                NotesMarkdown.FOLDER_TABLE, List.of(folder(1, "A", 2), folder(2, "B", 1)),
                NotesMarkdown.NOTE_TABLE, List.of(note(10, "Kreis", 1, ""))));

        assertEquals(1, files.size());
    }

    private static Map<String, Object> folder(int id, String name, Integer parentId) {
        final Map<String, Object> folder = new HashMap<>();
        folder.put("id", id);
        folder.put("name", name);
        folder.put("parent_id", parentId);
        return folder;
    }

    private static Map<String, Object> note(int id, String title, Integer folderId, String content) {
        final Map<String, Object> note = new HashMap<>();
        note.put("id", id);
        note.put("title", title);
        note.put("folder_id", folderId);
        note.put("content", content);
        return note;
    }
}
