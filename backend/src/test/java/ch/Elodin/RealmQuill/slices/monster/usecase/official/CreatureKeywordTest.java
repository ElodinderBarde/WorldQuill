package ch.Elodin.RealmQuill.slices.monster.usecase.official;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CreatureKeywordTest {

    private final CreatureKeyword keywords = new CreatureKeyword();

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "Großer Drache (chromatisch), chaotisch böse|Drache",
            "Mittelgroßer Schwarm winziger Untoter, neutral böse|Untot",
            "Großer Schwarm winziger Tiere, gesinnungslos|Tier",
            "Großes Tier (Dinosaurier), gesinnungslos|Dinosaurier",
            "Riesiger Riese, chaotisch böse|Riese",
            "Konstrukt von höchstens riesiger Größe, gesinnungslos|Konstrukt",
            "Großes celestisches Wesen (Engel), rechtschaffen gut|Himmlisch",
            "Kleines Feenwesen (Goblinoide), chaotisch neutral|Fee",
            "Kleiner oder mittelgroßer Humanoide (Magier), neutral|Humanoid"})
    void keywordOfTheType(String type, String keyword) {
        assertEquals(Optional.of(keyword), keywords.of(type));
    }

    @Test
    void unknownType_hasNoKeyword() {
        assertEquals(Optional.empty(), keywords.of("Mittelgroßes Wesen"));
    }

    @Test
    void onlySingleBeastsAreShiftable() {
        assertTrue(keywords.isShiftable("Mittelgroßes Tier, gesinnungslos"));
        assertTrue(keywords.isShiftable("Riesiges Tier (Dinosaurier), gesinnungslos"));
        assertFalse(keywords.isShiftable("Großer Schwarm winziger Tiere, gesinnungslos"));
        assertFalse(keywords.isShiftable("Große Monstrosität, gesinnungslos"));
    }
}
