package ch.Elodin.RealmQuill.slices.player.entity;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PlayerCharacterActionsTest {

    private static PlayerCharacterAction action(ActionKind kind, String name, boolean custom, String description) {
        final PlayerCharacterAction action = new PlayerCharacterAction();
        action.setKind(kind);
        action.setName(name);
        action.setCustom(custom);
        action.setDescription(description);
        return action;
    }

    @Test
    void replaceImportedActions_keepsOwnEntriesAndTheDescriptionsOfImportedOnes() {
        final PlayerCharacter character = new PlayerCharacter();
        character.addAction(action(ActionKind.BONUS_ACTION, "Rage", false, "Merkt sich der SL"));
        character.addAction(action(ActionKind.ACTION, "Dash", false, null));
        character.addAction(action(ActionKind.SPELL, "Feuerball", true, "Eigener Zauber"));

        character.replaceImportedActions(List.of(action(ActionKind.BONUS_ACTION, "Rage", false, null),
                action(ActionKind.ATTACK, "Axt", false, null)));

        assertEquals(List.of("Rage", "Axt", "Feuerball"), character.getActions().stream().map(PlayerCharacterAction::getName).toList());
        assertEquals("Merkt sich der SL", character.getActions().get(0).getDescription());
        assertNull(character.getActions().get(1).getDescription());
        assertEquals(2, character.getActions().get(2).getPosition());
    }

    @Test
    void replaceImportedActions_keepsEveryNameOnce() {
        final PlayerCharacter character = new PlayerCharacter();
        character.addAction(action(ActionKind.FEATURE, "Bardische Inspiration", true, "Eigene Notiz"));

        character.replaceImportedActions(List.of(action(ActionKind.BONUS_ACTION, "Bardische Inspiration", false, null),
                action(ActionKind.FEATURE, "Expertise", false, null),
                action(ActionKind.FEATURE, "expertise ", false, null)));

        assertEquals(List.of("Bardische Inspiration", "Expertise"),
                character.getActions().stream().map(PlayerCharacterAction::getName).toList());
        assertFalse(character.getActions().get(0).isCustom());
        assertEquals("Eigene Notiz", character.getActions().get(0).getDescription(), "the description of the own entry stays");
    }

    @Test
    void hasOtherActionNamed_ignoresCaseSpacesAndTheEntryItself() {
        final PlayerCharacter character = new PlayerCharacter();
        final PlayerCharacterAction rage = action(ActionKind.BONUS_ACTION, "Kampfrausch", false, null);
        character.addAction(rage);

        assertTrue(character.hasOtherActionNamed("  kampfRAUSCH ", null));
        assertFalse(character.hasOtherActionNamed("Kampfrausch", rage));
    }

    @Test
    void sheetFields_areTrimmedAndLimited() {
        assertEquals(List.of(new SheetField("Werte", "Mut", "14")),
                SheetFields.validated(List.of(new SheetField(" Werte ", " Mut ", " 14 "))));
        assertEquals(List.of(), SheetFields.validated(null));
        assertThrows(IllegalArgumentException.class, () -> SheetFields.validated(List.of(new SheetField("", "", "1"))));
    }
}
