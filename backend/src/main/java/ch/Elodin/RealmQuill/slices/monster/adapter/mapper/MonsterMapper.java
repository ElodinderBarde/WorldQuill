package ch.Elodin.RealmQuill.slices.monster.adapter.mapper;

import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.entity.MonsterStatBlock;
import ch.Elodin.RealmQuill.slices.monster.usecase.MonsterStatBlockInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.response.MonsterStatBlockDTO;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.response.MonsterDTO;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Objects;

@Component
public class MonsterMapper {

    public MonsterDTO toDTO(Monster monster) {
        if (monster == null) {
            return null;
        }
        final MonsterDTO dto = new MonsterDTO();
        dto.setId(monster.getId());
        dto.setName(monster.getMonsterName());
        dto.setDescription(monster.getDescription());
        dto.setChallengeRating(monster.getChallengeRating());
        dto.setIsShiftable(monster.getIsShiftable());
        dto.setSourceBook(monster.getSourceBook());
        dto.setPage1(monster.getPage1());
        dto.setPage2(monster.getPage2());
        dto.setPage3(monster.getPage3());
        dto.setIsFavorite(monster.getIsFavorite());
        dto.setKeyword(monster.getKeyword());
        dto.setMonsterIndex(monster.getMonsterIndex());
        dto.setNameEn(monster.getNameEn());
        dto.setOfficialRefId(monster.getOfficialRefId());
        return dto;
    }

    /** Board list: every monster with the mark whether the current user has hidden it. */
    public List<MonsterDTO> toDTOList(CatalogListing<Monster> listing) {
        return listing.entries().stream().map(monster -> withHidden(monster, listing.isHidden(monster.getId()))).toList();
    }

    public MonsterDTO withHidden(Monster monster, boolean hidden) {
        final MonsterDTO dto = toDTO(monster);
        dto.setHidden(hidden);
        return dto;
    }

    public List<MonsterDTO> toDTOList(List<Monster> monsters) {
        if (monsters == null) {
            return List.of();
        }
        return monsters.stream().filter(Objects::nonNull).map(this::toDTO).toList();
    }

    public MonsterStatBlockDTO toDTO(MonsterStatBlockInteractor.StatBlock statBlock) {
        final MonsterStatBlock values = statBlock.values();
        return new MonsterStatBlockDTO(values.getMonsterId(), values.getCreatureType(), values.getArmorClass(),
                values.getArmorClassText(), values.getHitPoints(), values.getHitPointsText(), values.getInitiative(),
                values.getSpeed(), values.getSkills(), values.getResistances(), values.getVulnerabilities(),
                values.getImmunities(), values.getGear(), values.getSenses(), values.getLanguages(),
                values.getChallengeText(), values.getExperience(), values.getAbilities(), values.isSummoned(),
                statBlock.actions().stream()
                        .map(action -> new MonsterStatBlockDTO.Action(action.getSection(), action.getName(),
                                action.getDescription()))
                        .toList());
    }

    public Monster toEntity(MonsterDTO dto) {
        if (dto == null) {
            return null;
        }
        final Monster monster = new Monster();
        monster.setMonsterName(dto.getName());
        monster.setDescription(dto.getDescription());
        monster.setIsFavorite(dto.getIsFavorite());
        monster.setSourceBook(dto.getSourceBook());
        monster.setPage1(dto.getPage1());
        monster.setPage2(dto.getPage2());
        monster.setPage3(dto.getPage3());
        monster.setChallengeRating(dto.getChallengeRating());
        monster.setKeyword(dto.getKeyword());
        monster.setIsShiftable(dto.getIsShiftable());
        monster.setMonsterIndex(dto.getMonsterIndex());
        return monster;
    }
}
