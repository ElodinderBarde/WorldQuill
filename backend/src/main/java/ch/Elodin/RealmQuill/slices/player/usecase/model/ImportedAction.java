package ch.Elodin.RealmQuill.slices.player.usecase.model;

import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DamageType;

/** Attack or action of an imported character. attackBonus, damageDice and damageType only for attacks. */
public record ImportedAction(ActionKind kind, String name, Integer attackBonus, String damageDice, DamageType damageType) {

    /** Length of player_character_action.name; a longer text from a sheet is cut instead of breaking the import. */
    public static final int MAX_NAME_LENGTH = 100;
    /** Length of player_character_action.damage_dice. */
    public static final int MAX_DICE_LENGTH = 30;

    public ImportedAction {
        name = cut(name, MAX_NAME_LENGTH);
        damageDice = cut(damageDice, MAX_DICE_LENGTH);
    }

    public static ImportedAction of(ActionKind kind, String name) {
        return new ImportedAction(kind, name, null, null, null);
    }

    private static String cut(String text, int maxLength) {
        if (text == null) {
            return null;
        }
        final String trimmed = text.trim();
        return trimmed.length() <= maxLength ? trimmed : trimmed.substring(0, maxLength).trim();
    }
}
