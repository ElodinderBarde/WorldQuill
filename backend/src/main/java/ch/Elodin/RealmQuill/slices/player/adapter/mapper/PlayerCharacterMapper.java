package ch.Elodin.RealmQuill.slices.player.adapter.mapper;

import ch.Elodin.RealmQuill.slices.player.usecase.model.PurseDTO;

import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Background;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.player.entity.ImportSource;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacterAction;
import ch.Elodin.RealmQuill.slices.player.usecase.model.response.PlayerCharacterDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.response.PlayerCharacterDTO.AbilitiesDTO;
import ch.Elodin.RealmQuill.slices.player.usecase.model.response.PlayerCharacterDTO.ActionDTO;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.Function;

@Component
public class PlayerCharacterMapper {

    public PlayerCharacterDTO toDTO(PlayerCharacter character) {
        return new PlayerCharacterDTO(
                character.getId(),
                character.getCharacterName(),
                character.getPlayerName(),
                character.getParty() == null ? null : character.getParty().getId(),
                character.getParty() == null ? null : character.getParty().getName(),
                PurseDTO.of(character.getPurse()),
                nameOf(character.getRace(), Race::getRacename),
                nameOf(character.getNpcClass(), NpcClass::getClassname),
                nameOf(character.getSubclass(), Subclass::getSubclassname),
                nameOf(character.getGender(), Gender::getGendername),
                nameOf(character.getBackground(), Background::getName),
                character.getLevel(),
                character.getAge(),
                new AbilitiesDTO(character.getStrength(), character.getDexterity(), character.getConstitution(),
                        character.getIntelligence(), character.getWisdom(), character.getCharisma()),
                character.getMaxHitPoints(),
                character.getCurrentHitPoints(),
                character.getTemporaryHitPoints(),
                character.getArmorClass(),
                character.getSpeedFeet(),
                character.getInitiativeBonus(),
                character.getProficiencyBonus(),
                character.getPassivePerception(),
                character.getImportSource().name(),
                character.getSourceUrl(),
                character.getImportSource() == ImportSource.DNDBEYOND,
                character.getAvatarUrl(),
                character.getImportedAt(),
                character.getRuleSystem(),
                character.getSheetFields(),
                character.getNotes(),
                character.getActions().stream().map(this::toDTO).toList());
    }

    public List<PlayerCharacterDTO> toDTOs(List<PlayerCharacter> characters) {
        return characters.stream().map(this::toDTO).toList();
    }

    private ActionDTO toDTO(PlayerCharacterAction action) {
        return new ActionDTO(action.getId(), action.getKind().name(), action.getName(), action.getAttackBonus(),
                action.getDamageDice(), action.getDamageType() == null ? null : action.getDamageType().name(),
                action.getDescription(), action.isCustom(), action.getRuleRef());
    }

    private <T> String nameOf(T entry, Function<T, String> name) {
        return entry == null ? null : name.apply(entry);
    }
}
