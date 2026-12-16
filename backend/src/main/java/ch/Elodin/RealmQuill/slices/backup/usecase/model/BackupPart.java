package ch.Elodin.RealmQuill.slices.backup.usecase.model;

/** Part of a backup that the user chooses for the import. Every table of the schema belongs to one part. */
public enum BackupPart {
    NOTES("Weltnotizen"),
    WORLDS("Welten, Orte, Fraktionen, Clans, Karten-Markierungen, Ruf, Log"),
    NPCS("NPCs"),
    SHOPS("Shops und Waren"),
    QUESTS("Quests und Begegnungen"),
    PLAYERS("Spieler, Gruppen und Inventar"),
    MAPS("Map Maker: Karten, eigene Assets, Siedlungsregeln"),
    SETTINGS("Einstellungen: Layout, Themes, Quellbücher, ausgeblendete Einträge, Preise");

    private final String label;

    BackupPart(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
