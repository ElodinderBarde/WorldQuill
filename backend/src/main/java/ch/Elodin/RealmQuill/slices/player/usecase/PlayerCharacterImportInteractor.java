package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.player.entity.DndBeyondLink;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacterAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;

/**
 * Imports player characters from a PDF or from D&D Beyond and updates them.
 * A second import of the same source updates the existing character instead of creating a copy:
 * D&D Beyond by the link, PDF by the character name.
 */
public class PlayerCharacterImportInteractor {

    private final PlayerCharacterGateway characterGateway;
    private final CharacterSheetPdfReader pdfReader;
    private final DndBeyondCharacterSource dndBeyondSource;
    private final LookupNameResolver nameResolver;
    private final Clock clock;

    public PlayerCharacterImportInteractor(PlayerCharacterGateway characterGateway, CharacterSheetPdfReader pdfReader,
                                           DndBeyondCharacterSource dndBeyondSource, LookupNameResolver nameResolver,
                                           Clock clock) {
        this.characterGateway = characterGateway;
        this.pdfReader = pdfReader;
        this.dndBeyondSource = dndBeyondSource;
        this.nameResolver = nameResolver;
        this.clock = clock;
    }

    @Transactional
    public PlayerCharacter importPdf(byte[] pdf) {
        final ImportedCharacter imported = pdfReader.read(pdf);
        final PlayerCharacter character = characterGateway
                .findByImportSourceAndCharacterName(ImportSource.PDF, imported.characterName())
                .orElseGet(() -> newCharacter(ImportSource.PDF, null));
        return save(character, imported);
    }

    @Transactional
    public PlayerCharacter importFromDndBeyond(String link) {
        final DndBeyondLink dndBeyondLink = DndBeyondLink.parse(link).orElseThrow(() -> new IllegalArgumentException(
                "Kein Link auf einen D&D-Beyond-Charakter (Beispiel: https://www.dndbeyond.com/characters/123456)."));
        final PlayerCharacter character = characterGateway.findBySourceUrl(dndBeyondLink.canonicalUrl())
                .orElseGet(() -> newCharacter(ImportSource.DNDBEYOND, dndBeyondLink.canonicalUrl()));
        return save(character, dndBeyondSource.load(dndBeyondLink));
    }

    /** Loads the character again from its stored D&D Beyond link. */
    @Transactional
    public PlayerCharacter refresh(long characterId) {
        final PlayerCharacter character = characterGateway.getById(characterId);
        if (character.getImportSource() != ImportSource.DNDBEYOND) {
            throw new IllegalArgumentException("Nur ein Charakter von D&D Beyond kann ueber den Link aktualisiert werden.");
        }
        final DndBeyondLink link = DndBeyondLink.parse(character.getSourceUrl())
                .orElseThrow(() -> new NotFoundException("D&D-Beyond-Link", character.getSourceUrl()));
        return save(character, dndBeyondSource.load(link));
    }

    private PlayerCharacter newCharacter(ImportSource source, String sourceUrl) {
        final PlayerCharacter character = new PlayerCharacter();
        character.setImportSource(source);
        character.setSourceUrl(sourceUrl);
        return character;
    }

    private PlayerCharacter save(PlayerCharacter character, ImportedCharacter imported) {
        applyIdentity(character, imported);
        applyNumbers(character, imported);
        character.replaceActions(imported.actions().stream().map(this::toAction).toList());
        character.setAvatarUrl(imported.avatarUrl());
        character.setImportedAt(Instant.now(clock));
        return characterGateway.save(character);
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

    private PlayerCharacterAction toAction(ImportedAction imported) {
        final PlayerCharacterAction action = new PlayerCharacterAction();
        action.setKind(imported.kind());
        action.setName(imported.name());
        action.setAttackBonus(imported.attackBonus());
        action.setDamageDice(imported.damageDice());
        action.setDamageType(imported.damageType());
        return action;
    }
}
