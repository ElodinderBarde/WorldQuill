package ch.Elodin.RealmQuill.slices.monster.usecase.official;

import java.util.List;
import java.util.Optional;

/**
 * Derives the keyword of the monster catalog ("Drache", "Untot" ...) from the creature type of the SRD
 * ("Großer Drache (chromatisch), chaotisch böse"). The keywords are the words that the catalog already uses.
 */
public class CreatureKeyword {

    static final String BEAST = "Tier";
    static final String DINOSAUR = "Dinosaurier";
    private static final String SWARM = "Schwarm";

    private record Rule(String stem, String keyword) {
    }

    // Order matters: the subtype (Dinosaurier) before the type, and "Untote" before "Tier" for a swarm of undead.
    private static final List<Rule> RULES = List.of(
            new Rule("Dinosaurier", DINOSAUR),
            new Rule("Drache", "Drache"),
            new Rule("Untote", "Untot"),
            new Rule("Unhold", "Unhold"),
            new Rule("Elementar", "Elementar"),
            new Rule("Konstrukt", "Konstrukt"),
            new Rule("Riese", "Riese"),
            new Rule("Pflanze", "Pflanze"),
            new Rule("Aberration", "Aberration"),
            new Rule("Feenwesen", "Fee"),
            new Rule("celestisch", "Himmlisch"),
            new Rule("Schlick", "Schlick"),
            new Rule("Humanoide", "Humanoid"),
            new Rule("Monstrosität", "Monstrosität"),
            new Rule("Tier", BEAST));

    /** Empty if the type has none of the known words. */
    public Optional<String> of(String creatureType) {
        return RULES.stream().filter(rule -> creatureType.contains(rule.stem())).map(Rule::keyword).findFirst();
    }

    /** Wild Shape: a single beast. A swarm of beasts is not one beast. */
    public boolean isShiftable(String creatureType) {
        return of(creatureType).filter(keyword -> keyword.equals(BEAST) || keyword.equals(DINOSAUR)).isPresent()
                && !creatureType.contains(SWARM);
    }
}
