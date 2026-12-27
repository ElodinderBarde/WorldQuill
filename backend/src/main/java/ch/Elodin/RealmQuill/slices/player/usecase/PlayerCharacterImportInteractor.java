package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.player.entity.DndBeyondLink;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacterAction;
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
    private final CharacterSheetApplier sheetApplier;
    private final ImportedActionTranslator actionTranslator;
    private final Clock clock;

    public PlayerCharacterImportInteractor(PlayerCharacterGateway characterGateway, CharacterSheetPdfReader pdfReader,
                                           DndBeyondCharacterSource dndBeyondSource, LookupNameResolver nameResolver,
                                           ImportedActionTranslator actionTranslator, Clock clock) {
        this.characterGateway = characterGateway;
        this.pdfReader = pdfReader;
        this.dndBeyondSource = dndBeyondSource;
        this.sheetApplier = new CharacterSheetApplier(nameResolver);
        this.actionTranslator = actionTranslator;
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
        sheetApplier.apply(character, imported);
        character.replaceImportedActions(actionTranslator.translate(imported.actions()).stream().map(this::toAction).toList());
        character.setAvatarUrl(imported.avatarUrl());
        character.setImportedAt(Instant.now(clock));
        return characterGateway.save(character);
    }

    private PlayerCharacterAction toAction(ImportedAction imported) {
        final PlayerCharacterAction action = new PlayerCharacterAction();
        action.setKind(imported.kind());
        action.setName(imported.name());
        action.setAttackBonus(imported.attackBonus());
        action.setDamageDice(imported.damageDice());
        action.setDamageType(imported.damageType());
        action.setRuleRef(imported.ruleRef());
        return action;
    }
}
