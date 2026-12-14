package ch.Elodin.RealmQuill.slices.npc.entity;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Symbols are keys since V69; an old letter (older backup or request) still reads as its symbol. */
class EnumSymbolTest {

    private final NpcSymbolConverter converter = new NpcSymbolConverter();

    @Test
    void readsKeysAndOldLetters() {
        assertThat(EnumSymbol.of("katze")).isEqualTo(EnumSymbol.katze);
        assertThat(EnumSymbol.of("j")).isEqualTo(EnumSymbol.katze);
        assertThat(EnumSymbol.of("z")).isEqualTo(EnumSymbol.fahne);
        assertThat(EnumSymbol.of(" ")).isNull();
    }

    @Test
    void anUnknownValueIsAnError() {
        assertThatThrownBy(() -> EnumSymbol.of("einhorn")).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void theColumnStoresTheKey() {
        assertThat(converter.convertToDatabaseColumn(EnumSymbol.quest_hinweis)).isEqualTo("quest_hinweis");
        assertThat(converter.convertToEntityAttribute("a")).isEqualTo(EnumSymbol.koch);
        assertThat(converter.convertToEntityAttribute(null)).isNull();
    }

    @Test
    void jsonReadsAnOldLetterAndWritesTheKey() throws Exception {
        final ObjectMapper json = new ObjectMapper();

        assertThat(json.readValue("\"b\"", EnumSymbol.class)).isEqualTo(EnumSymbol.romanze);
        assertThat(json.writeValueAsString(EnumSymbol.reise)).isEqualTo("\"reise\"");
    }
}
