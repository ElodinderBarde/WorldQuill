package ch.Elodin.RealmQuill.slices.npc.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.Arrays;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Symbol of an NPC (column npc.symbol, also map_marker.flag). The name is the stored key; the frontend has the same
 * keys with names and images (npc/usecase/npcSymbols.js). Until V69 the symbols were the letters a ... z: an older
 * backup or request still holds them, so {@link #of(String)} reads both. Lower-case names because they are the keys.
 */
public enum EnumSymbol {
    koch("a"),
    romanze("b"),
    engel("c"),
    kuss("d"),
    kerze("e"),
    anker("f"),
    information("g"),
    geschenkgeber("h"),
    geist("i"),
    katze("j"),
    spion("k"),
    erleuchtung("l"),
    buch("m"),
    spielkarte("n"),
    drache("o"),
    preis("p"),
    zirkus("q"),
    schloss("r"),
    grab("s"),
    daemon("t"),
    biss("u"),
    feuer("v"),
    sonne("w"),
    stern("x"),
    idee("y"),
    fahne("z"),
    questgeber(null),
    quest_hinweis(null),
    wanderhaendler(null),
    alchemist(null),
    gluecksspieler(null),
    duell(null),
    schatzkarte(null),
    reise(null),
    wegweiser(null),
    sternenbanner(null),
    wolfsbanner(null),
    kleeblattbanner(null);

    private static final Map<String, EnumSymbol> BY_STORED_VALUE = Arrays.stream(values())
            .flatMap(symbol -> symbol.legacyLetter == null
                    ? Stream.of(Map.entry(symbol.name(), symbol))
                    : Stream.of(Map.entry(symbol.name(), symbol), Map.entry(symbol.legacyLetter, symbol)))
            .collect(Collectors.toUnmodifiableMap(Map.Entry::getKey, Map.Entry::getValue));

    /** Letter of the symbol before V69; null for a symbol added later. */
    private final String legacyLetter;

    EnumSymbol(String legacyLetter) {
        this.legacyLetter = legacyLetter;
    }

    /** Symbol of a key or of an old letter; null for null or an empty text. */
    @JsonCreator
    public static EnumSymbol of(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        final EnumSymbol symbol = BY_STORED_VALUE.get(value.trim());
        if (symbol == null) {
            throw new IllegalArgumentException("Unbekanntes NPC-Symbol: " + value);
        }
        return symbol;
    }
}
