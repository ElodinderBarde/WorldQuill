package ch.Elodin.RealmQuill.slices.settlement.usecase;

import java.util.random.RandomGenerator;

/** Port: makes a name proposal for a shop of the given type. The caller checks the proposal for duplicates. */
public interface ShopNameGenerator {

    String propose(String shopTypeName, RandomGenerator random);
}
