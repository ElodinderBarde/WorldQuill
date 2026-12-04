package ch.Elodin.RealmQuill.slices.monster.usecase.official;

/** Entry of "actions" in monsters.json. section: camel case key of the file (bonusActions). */
public record ActionDefinition(String section, int position, String name, String text) {
}
