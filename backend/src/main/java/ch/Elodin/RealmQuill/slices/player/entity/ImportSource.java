package ch.Elodin.RealmQuill.slices.player.entity;

/** Origin of the data of a player character. Only a D&D Beyond character can be updated from its link. */
public enum ImportSource {
    PDF,
    DNDBEYOND,
    /** Entered by the game master on the page (no import). */
    MANUAL
}
