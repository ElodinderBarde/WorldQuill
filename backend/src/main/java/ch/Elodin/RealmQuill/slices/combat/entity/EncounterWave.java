package ch.Elodin.RealmQuill.slices.combat.entity;

import java.util.List;

/** One wave of an encounter: the groups that join the combat together. name is optional ("Welle 2" else). */
public record EncounterWave(String name, List<EncounterGroup> groups) {
}
