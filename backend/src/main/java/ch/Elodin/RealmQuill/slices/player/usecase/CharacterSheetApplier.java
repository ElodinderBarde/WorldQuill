package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;

/**
 * Writes the sheet values (identity, ability scores, combat values) of an ImportedCharacter into a character.
 * Used by the import and by the sheet that the game master fills in on the page.
 */
class CharacterSheetApplier {

    private final LookupNameResolver nameResolver;

    CharacterSheetApplier(LookupNameResolver nameResolver) {
        this.nameResolver = nameResolver;
    }

    void apply(PlayerCharacter character, ImportedCharacter imported) {
        applyIdentity(character, imported);
        applyNumbers(character, imported);
    }

    private void applyIdentity(PlayerCharacter character, ImportedCharacter imported) {
        character.setCharacterName(imported.characterName().trim());
        if (!character.isPlayerNameCustom()) {
            character.setPlayerName(imported.playerName());
        }
        character.setRace(nameResolver.race(imported.raceName()));
        final NpcClass npcClass = nameResolver.npcClass(imported.className());
        character.setNpcClass(npcClass);
        character.setSubclass(nameResolver.subclass(imported.subclassName(), npcClass));
        character.setGender(nameResolver.gender(imported.genderName()));
        character.setBackground(nameResolver.background(imported.backgroundName()));
        character.setLevel(Math.max(1, imported.level()));
        character.setAge(imported.age());
    }

    private void applyNumbers(PlayerCharacter character, ImportedCharacter imported) {
        final AbilityScores abilities = imported.abilities();
        character.setStrength(abilities.strength());
        character.setDexterity(abilities.dexterity());
        character.setConstitution(abilities.constitution());
        character.setIntelligence(abilities.intelligence());
        character.setWisdom(abilities.wisdom());
        character.setCharisma(abilities.charisma());
        character.setMaxHitPoints(imported.maxHitPoints());
        // A PDF has no current hit points: a new character starts unhurt, an update keeps the value of the DM.
        if (imported.currentHitPoints() != null) {
            character.setCurrentHitPoints(imported.currentHitPoints());
        } else if (character.getCurrentHitPoints() == null) {
            character.setCurrentHitPoints(imported.maxHitPoints());
        }
        if (imported.temporaryHitPoints() != null) {
            character.setTemporaryHitPoints(imported.temporaryHitPoints());
        }
        character.setArmorClass(imported.armorClass());
        character.setSpeedFeet(imported.speedFeet());
        character.setInitiativeBonus(imported.initiativeBonus());
        character.setProficiencyBonus(imported.proficiencyBonus());
        character.setPassivePerception(imported.passivePerception());
    }
}
