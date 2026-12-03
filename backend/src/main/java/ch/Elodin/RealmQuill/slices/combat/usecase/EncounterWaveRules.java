package ch.Elodin.RealmQuill.slices.combat.usecase;

import ch.Elodin.RealmQuill.slices.combat.entity.DiceNotation;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterGroup;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterWave;

import java.util.List;

/** Checks the waves and groups of an encounter and brings them into normal form (trimmed texts, dice notation). */
public class EncounterWaveRules {

    static final int MAX_WAVES = 10;
    static final int MAX_GROUPS = 20;
    static final int MAX_WAVE_NAME_LENGTH = 40;
    static final int MAX_GROUP_NAME_LENGTH = 100;
    /** The same limit as the monster form of the combat (more monsters of one kind are not practical). */
    static final int MAX_COUNT = 30;
    static final int MAX_ARMOR_CLASS = 50;
    static final int MIN_INITIATIVE_BONUS = -10;
    static final int MAX_INITIATIVE_BONUS = 20;

    public List<EncounterWave> validWaves(List<EncounterWave> waves) {
        if (waves == null || waves.isEmpty() || waves.size() > MAX_WAVES) {
            throw new IllegalArgumentException("Eine Begegnung hat 1 bis " + MAX_WAVES + " Wellen.");
        }
        return waves.stream().map(this::validWave).toList();
    }

    private EncounterWave validWave(EncounterWave wave) {
        if (wave == null || wave.groups() == null || wave.groups().isEmpty() || wave.groups().size() > MAX_GROUPS) {
            throw new IllegalArgumentException("Eine Welle hat 1 bis " + MAX_GROUPS + " Gruppen.");
        }
        final String name = optionalText(wave.name(), MAX_WAVE_NAME_LENGTH, "Der Name der Welle");
        return new EncounterWave(name, wave.groups().stream().map(this::validGroup).toList());
    }

    private EncounterGroup validGroup(EncounterGroup group) {
        if (group == null) {
            throw new IllegalArgumentException("Eine Gruppe der Welle fehlt.");
        }
        final String name = optionalText(group.name(), MAX_GROUP_NAME_LENGTH, "Der Name der Gruppe");
        if (name == null) {
            throw new IllegalArgumentException("Jede Gruppe braucht einen Namen (z. B. Goblin).");
        }
        if (group.count() < 1 || group.count() > MAX_COUNT) {
            throw new IllegalArgumentException("Die Anzahl muss zwischen 1 und " + MAX_COUNT + " liegen.");
        }
        return new EncounterGroup(name, group.monsterId(), group.count(), validHitPoints(group.hitPoints()),
                inRange(group.armorClass(), 0, MAX_ARMOR_CLASS, "Die RK"),
                inRange(group.initiativeBonus(), MIN_INITIATIVE_BONUS, MAX_INITIATIVE_BONUS, "Der Initiative-Bonus"));
    }

    static String validHitPoints(String hitPoints) {
        if (hitPoints == null || hitPoints.isBlank()) {
            return null;
        }
        return DiceNotation.parse(hitPoints)
                .map(DiceNotation::text)
                .orElseThrow(() -> new IllegalArgumentException(
                        "TP \"" + hitPoints.trim() + "\": eine Zahl oder Würfelnotation wie 2d8+4."));
    }

    private static String optionalText(String text, int maxLength, String what) {
        if (text == null || text.isBlank()) {
            return null;
        }
        final String trimmed = text.trim();
        if (trimmed.length() > maxLength) {
            throw new IllegalArgumentException(what + " ist laenger als " + maxLength + " Zeichen.");
        }
        return trimmed;
    }

    private static Integer inRange(Integer value, int min, int max, String what) {
        if (value != null && (value < min || value > max)) {
            throw new IllegalArgumentException(what + " muss zwischen " + min + " und " + max + " liegen.");
        }
        return value;
    }
}
