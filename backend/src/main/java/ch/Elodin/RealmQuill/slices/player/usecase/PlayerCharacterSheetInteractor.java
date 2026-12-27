package ch.Elodin.RealmQuill.slices.player.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.player.entity.ActionKind;
import ch.Elodin.RealmQuill.slices.player.entity.DamageType;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacterAction;
import ch.Elodin.RealmQuill.slices.player.entity.SheetFields;
import ch.Elodin.RealmQuill.slices.player.usecase.model.AbilityScores;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.AbilityRequest;
import ch.Elodin.RealmQuill.slices.player.usecase.model.request.CharacterSheetRequest;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Characters without import (any rule system) and the sheet and abilities the game master edits on the page.
 * An import of D&D Beyond overwrites the sheet values again; own abilities stay (PlayerCharacter.replaceImportedActions).
 */
public class PlayerCharacterSheetInteractor {

    static final int MAX_RULE_SYSTEM_LENGTH = 60;
    static final int MAX_DESCRIPTION_LENGTH = 20000;
    private static final int DEFAULT_SCORE = 10;
    private static final AbilityScores DEFAULT_ABILITIES =
            new AbilityScores(DEFAULT_SCORE, DEFAULT_SCORE, DEFAULT_SCORE, DEFAULT_SCORE, DEFAULT_SCORE, DEFAULT_SCORE);
    private static final Pattern RULE_REF = Pattern.compile("(spell|feature|feat):\\d{1,9}");

    private final PlayerCharacterGateway characterGateway;
    private final CharacterSheetApplier sheetApplier;
    private final Clock clock;

    public PlayerCharacterSheetInteractor(PlayerCharacterGateway characterGateway, LookupNameResolver nameResolver,
                                          Clock clock) {
        this.characterGateway = characterGateway;
        this.sheetApplier = new CharacterSheetApplier(nameResolver);
        this.clock = clock;
    }

    @Transactional
    public PlayerCharacter create(CharacterSheetRequest request) {
        final PlayerCharacter character = new PlayerCharacter();
        character.setImportSource(ImportSource.MANUAL);
        applySheet(character, request);
        return characterGateway.save(character);
    }

    @Transactional
    public PlayerCharacter updateSheet(long id, CharacterSheetRequest request) {
        return characterGateway.modify(id, character -> applySheet(character, request));
    }

    @Transactional
    public PlayerCharacter addAbility(long characterId, AbilityRequest request) {
        return characterGateway.modify(characterId, character -> {
            final PlayerCharacterAction action = new PlayerCharacterAction();
            action.setCustom(true);
            applyAbility(character, action, request);
            character.addAction(action);
        });
    }

    /** Imported entries take only a description; name, kind and numbers would come back with the next import. */
    @Transactional
    public PlayerCharacter updateAbility(long characterId, long abilityId, AbilityRequest request) {
        return characterGateway.modify(characterId, character -> {
            final PlayerCharacterAction action = abilityOf(character, abilityId);
            if (action.isCustom()) {
                applyAbility(character, action, request);
            } else {
                action.setDescription(description(request.description()));
            }
        });
    }

    @Transactional
    public PlayerCharacter removeAbility(long characterId, long abilityId) {
        return characterGateway.modify(characterId, character -> {
            character.getActions().remove(abilityOf(character, abilityId));
            for (int position = 0; position < character.getActions().size(); ++position) {
                character.getActions().get(position).setPosition(position);
            }
        });
    }

    private void applySheet(PlayerCharacter character, CharacterSheetRequest request) {
        final String playerName = trimmedOrNull(request.playerName());
        character.setPlayerName(playerName);
        character.setPlayerNameCustom(playerName != null);
        final Integer max = request.maxHitPoints();
        final Integer current = currentHitPoints(character.getCurrentHitPoints(), max);
        sheetApplier.apply(character, new ImportedCharacter(request.characterName(), playerName, request.raceName(),
                request.className(), request.subclassName(), request.level() == null ? 1 : request.level(),
                request.genderName(), request.backgroundName(), request.age(),
                request.abilities() == null ? DEFAULT_ABILITIES : request.abilities(), max,
                current, null, request.armorClass(),
                request.speedFeet(), request.initiativeBonus(), request.proficiencyBonus(),
                request.passivePerception(), null, null));
        character.setRuleSystem(ruleSystem(request.ruleSystem()));
        character.setSheetFields(SheetFields.validated(request.sheetFields()));
        if (character.getImportSource() == ImportSource.MANUAL) {
            character.setAvatarUrl(trimmedOrNull(request.avatarUrl()));
            character.setImportedAt(Instant.now(clock));
        }
    }

    /** Current hit points stay, but not above the new maximum; a new character starts unhurt. */
    private static Integer currentHitPoints(Integer current, Integer max) {
        if (current == null || max == null) {
            return max;
        }
        return Integer.valueOf(Math.min(current, max));
    }

    private void applyAbility(PlayerCharacter character, PlayerCharacterAction action, AbilityRequest request) {
        final ImportedAction cleaned = new ImportedAction(kind(request.kind()), request.name(), request.attackBonus(),
                request.damageDice(), damageType(request.damageType()));
        if (cleaned.name() == null || cleaned.name().isEmpty()) {
            throw new IllegalArgumentException("Die Fähigkeit braucht einen Namen.");
        }
        if (character.hasOtherActionNamed(cleaned.name(), action)) {
            throw new IllegalArgumentException("„" + cleaned.name() + "“ steht schon auf dem Bogen.");
        }
        action.setKind(cleaned.kind());
        action.setName(cleaned.name());
        action.setAttackBonus(cleaned.attackBonus());
        action.setDamageDice(trimmedOrNull(cleaned.damageDice()));
        action.setDamageType(cleaned.damageType());
        action.setDescription(description(request.description()));
        action.setRuleRef(ruleRef(request.ruleRef()));
    }

    private static PlayerCharacterAction abilityOf(PlayerCharacter character, long abilityId) {
        return character.getActions().stream()
                .filter(action -> action.getId() != null && action.getId() == abilityId)
                .findFirst()
                .orElseThrow(() -> new NotFoundException("Fähigkeit", abilityId));
    }

    private static ActionKind kind(String code) {
        if (code == null || code.isBlank()) {
            return ActionKind.OTHER;
        }
        try {
            return ActionKind.valueOf(code.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Unbekannte Art der Fähigkeit: " + code, e);
        }
    }

    private static DamageType damageType(String code) {
        if (code == null || code.isBlank()) {
            return null;
        }
        try {
            return DamageType.valueOf(code.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Unbekannte Schadensart: " + code, e);
        }
    }

    private static String ruleSystem(String text) {
        final String name = trimmedOrNull(text);
        if (name != null && name.length() > MAX_RULE_SYSTEM_LENGTH) {
            throw new IllegalArgumentException("Das Regelwerk hat höchstens " + MAX_RULE_SYSTEM_LENGTH + " Zeichen.");
        }
        return name;
    }

    private static String description(String text) {
        final String description = trimmedOrNull(text);
        if (description != null && description.length() > MAX_DESCRIPTION_LENGTH) {
            throw new IllegalArgumentException("Die Beschreibung hat höchstens " + MAX_DESCRIPTION_LENGTH + " Zeichen.");
        }
        return description;
    }

    private static String ruleRef(String text) {
        final String ref = trimmedOrNull(text);
        if (ref != null && !RULE_REF.matcher(ref).matches()) {
            throw new IllegalArgumentException("Unbekannter Regelverweis: " + ref);
        }
        return ref;
    }

    private static String trimmedOrNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }
}
