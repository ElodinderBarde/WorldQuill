package ch.Elodin.RealmQuill.slices.settlement.usecase;

import java.util.Set;
import java.util.random.RandomGenerator;

/**
 * Generates a name that is not in the taken set: the generator rerolls, and when the word lists run out,
 * a number makes the last proposal unique ("Zum Roten Hahn 2").
 */
class UniqueNamePicker {

    static final int MAX_ATTEMPTS = 25;
    private static final int FIRST_NUMBER = 2;

    private final ShopNameGenerator generator;

    UniqueNamePicker(ShopNameGenerator generator) {
        this.generator = generator;
    }

    /** Picks a free name and adds its key to taken. */
    String pick(String shopTypeName, Set<String> taken, RandomGenerator random) {
        String proposal = shopTypeName;
        for (int attempt = 0; attempt < MAX_ATTEMPTS; ++attempt) {
            proposal = generator.propose(shopTypeName, random);
            if (taken.add(ShopNameKey.of(proposal))) {
                return proposal;
            }
        }
        int number = FIRST_NUMBER;
        while (!taken.add(ShopNameKey.of(proposal + " " + number))) {
            ++number;
        }
        return proposal + " " + number;
    }
}
