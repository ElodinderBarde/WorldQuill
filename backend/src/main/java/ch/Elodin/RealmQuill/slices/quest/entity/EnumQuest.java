package ch.Elodin.RealmQuill.slices.quest.entity;
public enum EnumQuest {
offen, abgeschlossen;

    public static EnumQuest fromString(String value) {
        return EnumQuest.valueOf(value.trim().toLowerCase());
    }

}
