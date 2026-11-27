package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;

import ch.Elodin.RealmQuill.slices.npc.entity.NpcStats;


public record AbilityStatsDTO(
        AbilityScoreDTO strength,
        AbilityScoreDTO dexterity,
        AbilityScoreDTO constitution,
        AbilityScoreDTO intelligence,
        AbilityScoreDTO wisdom,
        AbilityScoreDTO charisma,
        Integer armorClass
) {
    public static AbilityStatsDTO from(NpcStats stats) {
        return new AbilityStatsDTO(
                AbilityScoreDTO.from(stats.getStrength()),
                AbilityScoreDTO.from(stats.getDexterity()),
                AbilityScoreDTO.from(stats.getConstitution()),
                AbilityScoreDTO.from(stats.getIntelligence()),
                AbilityScoreDTO.from(stats.getWisdom()),
                AbilityScoreDTO.from(stats.getCharisma()),
                stats.getArmor() != null ? stats.getArmor().getArmorClass() : null
        );
    }
}