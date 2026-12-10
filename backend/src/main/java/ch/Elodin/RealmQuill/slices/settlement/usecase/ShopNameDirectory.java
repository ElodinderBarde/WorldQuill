package ch.Elodin.RealmQuill.slices.settlement.usecase;

import java.util.List;

/**
 * Port: names of the shops that exist already in a world. Standalone: sample names.
 * In RealmQuill an adapter over shop -> location -> campaign of the current user.
 */
public interface ShopNameDirectory {

    List<String> shopNames(long worldId);
}
