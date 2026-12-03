package ch.Elodin.RealmQuill.slices.combat.entity;

/**
 * Monsters of one kind in a wave. monsterId: optional link to the monster list (the name stays, also when the
 * monster is deleted). hitPoints: fixed number or dice notation (see DiceNotation); null: no hit points.
 * initiativeBonus: usually the dexterity modifier; the initiative is d20 + bonus.
 */
public record EncounterGroup(String name, Integer monsterId, int count, String hitPoints, Integer armorClass,
                             Integer initiativeBonus) {
}
