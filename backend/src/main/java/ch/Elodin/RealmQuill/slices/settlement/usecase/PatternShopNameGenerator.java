package ch.Elodin.RealmQuill.slices.settlement.usecase;

import java.util.List;
import java.util.Locale;
import java.util.random.RandomGenerator;

/**
 * Simple name generator from word lists: "Zum Goldenen Hirsch" for inns, otherwise "Gerolds Schmiede" or
 * "Schmiede zum Roten Anker". Enough variety for the duplicate check to find a free name fast.
 */
public class PatternShopNameGenerator implements ShopNameGenerator {

    private static final List<String> INN_WORDS = List.of("taverne", "gasthaus", "wirtshaus", "schenke", "restaurant");
    private static final List<String> ADJECTIVES = List.of("Goldenen", "Silbernen", "Roten", "Schwarzen", "Grünen",
            "Alten", "Lustigen", "Tanzenden", "Schlafenden", "Wilden", "Blauen", "Krummen", "Weissen", "Eisernen");
    private static final List<String> NOUNS = List.of("Hirsch", "Krug", "Eber", "Drachen", "Hahn", "Anker", "Bären",
            "Kessel", "Mond", "Raben", "Fass", "Hufeisen", "Greif", "Ochsen");
    private static final List<String> OWNERS = List.of("Gerold", "Alrik", "Brida", "Hilde", "Odo", "Mira", "Tamo",
            "Lenja", "Wido", "Asa", "Ragnar", "Ysolde", "Bertolf", "Kunna", "Fenwick", "Talia");
    private static final String GENITIVE_ENDINGS = "sxz";

    @Override
    public String propose(String shopTypeName, RandomGenerator random) {
        final String sign = pick(ADJECTIVES, random) + " " + pick(NOUNS, random);
        if (isInn(shopTypeName)) {
            return "Zum " + sign;
        }
        return random.nextBoolean()
                ? genitive(pick(OWNERS, random)) + " " + shopTypeName
                : shopTypeName + " zum " + sign;
    }

    private static boolean isInn(String shopTypeName) {
        final String lower = shopTypeName.toLowerCase(Locale.ROOT);
        return INN_WORDS.stream().anyMatch(lower::contains);
    }

    private static String genitive(String owner) {
        final char last = Character.toLowerCase(owner.charAt(owner.length() - 1));
        return GENITIVE_ENDINGS.indexOf(last) >= 0 ? owner + "'" : owner + "s";
    }

    private static String pick(List<String> words, RandomGenerator random) {
        return words.get(random.nextInt(words.size()));
    }
}
