package ch.Elodin.RealmQuill.slices.player.usecase.model;

import ch.Elodin.RealmQuill.slices.player.entity.Purse;

import java.util.Map;

/**
 * Coins: copper, silver, electrum, gold, platinum and the coins of own units (custom: code -> count);
 * valueInCopper (D&D coins only) only for display.
 */
public record PurseDTO(int copper, int silver, int electrum, int gold, int platinum, Map<String, Integer> custom,
                       long valueInCopper) {

    public static PurseDTO of(Purse purse) {
        final Purse coins = purse == null ? Purse.EMPTY : purse;
        return new PurseDTO(coins.copper(), coins.silver(), coins.electrum(), coins.gold(), coins.platinum(),
                coins.custom(), coins.valueInCopper());
    }

    public Purse toPurse() {
        return new Purse(copper, silver, electrum, gold, platinum, custom);
    }
}
