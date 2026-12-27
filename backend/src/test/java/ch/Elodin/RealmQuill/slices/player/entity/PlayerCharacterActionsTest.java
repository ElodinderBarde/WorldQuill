package ch.Elodin.RealmQuill.slices.player.entity;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
    void sheetFields_areTrimmedAndLimited() {
        assertEquals(List.of(new SheetField("Werte", "Mut", "14")),
                SheetFields.validated(List.of(new SheetField(" Werte ", " Mut ", " 14 "))));
        assertEquals(List.of(), SheetFields.validated(null));
        assertThrows(IllegalArgumentException.class, () -> SheetFields.validated(List.of(new SheetField("", "", "1"))));
    }
}
