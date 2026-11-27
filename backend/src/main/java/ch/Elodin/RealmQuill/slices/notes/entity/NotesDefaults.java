package ch.Elodin.RealmQuill.slices.notes.entity;

/** Fixed names and texts of the notes structure that the application creates itself. */
public final class NotesDefaults {

    public static final String CATEGORY_NAME = "Allgemein";
    public static final String MAIN_FOLDER_NAME = "Dein Hauptordner";
    public static final String USER_ROOT_LOOKUP_NAME = "Root";
    public static final String USER_ROOT_FOLDER_NAME = "Deine Notizen";

    public static final String WORLD_NOTES_FOLDER = "Weltnotizen";
    public static final String NPC_FOLDER = "NPC";
    public static final String SETTLEMENTS_FOLDER = "Ortschaften";
    public static final String CLANS_FOLDER = "Clans";
    public static final String CITIES_FOLDER = "Städte";
    public static final String VILLAGES_FOLDER = "Dörfer";
    public static final String OTHER_FOLDER = "Sonstige";
    public static final String BUILDINGS_FOLDER = "Gebäude";
    public static final String QUESTS_FOLDER = "Quests";
    public static final String MEMBERS_FOLDER = "Mitglieder";

    public static final String FIRST_NOTE_TITLE = "Deine erste Notiz";
    public static final String FIRST_NOTE_CONTENT = "Dies ist deine persönliche erste Notiz!";
    public static final String WELCOME_NOTE_TITLE = "Willkommen in NotesHandler";
    public static final String WELCOME_NOTE_CONTENT = """
Dies ist deine erste Notiz.

Die Plattform unterstützt **Markdown**.
Viel Spaß beim Schreiben!

# Hello There
## Das ist eine Überschrift
Verwalte deine Notizen einfach mit Drag and Drop, sowie dem Kontextmenü bei Rechtsklick auf einen Ordner oder Notiz.

---
Markdown unterstützt einige verschiedene Funktionen

### Codeblöcke
```cpp
std::cout << "Ich kann hier auch Codeblöcke verwenden";
std::endl;
// ich lasse diesen Code nach 10 zählen
for (int i = 0; i < 10; ++i) {
    std::cout << "\\nIch kann auf " << i << " zählen!";
}
```
---
### Optische bearbeitung

Einen Codeblock hier zu erkennen ist jedoch nicht ganz einfach
aber ich kann auch **Fett** aber auch *kursiv*.

---
Für weitere  Syntaxhilfe → www.markdown.de
""";

    private NotesDefaults() {
    }
}
