package ch.Elodin.RealmQuill.slices.player.entity;

/**
 * Field of a free character sheet: section (group heading, may be empty), name and value.
 * A value that starts with "=" is a formula over other fields; the browser computes it.
 */
public record SheetField(String section, String name, String value) {
}
