package ch.Elodin.RealmQuill.slices.monster.entity;

/** One ability of a stat block: score, modifier and saving throw bonus. */
public record AbilityScore(int score, int mod, int save) {
}
