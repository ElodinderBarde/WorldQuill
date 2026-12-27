package ch.Elodin.RealmQuill.slices.player.usecase.model;

import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DamageType;

/**
 * Attack, action, spell or feature of an imported character. attackBonus, damageDice and damageType only for attacks.
 * ruleRef: entry of the official rules with the rule text (spell:12, feature:5, feat:3), set by the translation.
 */
public record ImportedAction(ActionKind kind, String name, Integer attackBonus, String damageDice, DamageType damageType,
                             String ruleRef) {

    /** Length of player_character_action.name; a longer text from a sheet is cut instead of breaking the import. */
    public static final int MAX_NAME_LENGTH = 100;
    /** Length of player_character_action.damage_dice. */
    public static final int MAX_DICE_LENGTH = 30;

    public ImportedAction {
        name = cut(name, MAX_NAME_LENGTH);
        damageDice = cut(damageDice, MAX_DICE_LENGTH);
    }

    public ImportedAction(ActionKind kind, String name, Integer attackBonus, String damageDice, DamageType damageType) {
        this(kind, name, attackBonus, damageDice, damageType, null);
    }

    public static ImportedAction of(ActionKind kind, String name) {
        return new ImportedAction(kind, name, null, null, null);
    }

    /** Same entry with the German name of the official rules. */
    public ImportedAction translated(String germanName, String officialRuleRef) {
        return new ImportedAction(kind, germanName, attackBonus, damageDice, damageType, officialRuleRef);
    }

    private static String cut(String text, int maxLength) {
        if (text == null) {
            return null;
        }
        final String trimmed = text.trim();
        return trimmed.length() <= maxLength ? trimmed : trimmed.substring(0, maxLength).trim();
    }
}
