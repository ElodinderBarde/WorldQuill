package ch.Elodin.RealmQuill.slices.npc.usecase.model.response;

import ch.Elodin.RealmQuill.slices.npc.entity.AbilityScore;


public record AbilityScoreDTO(int score, int modifier) {
    public static AbilityScoreDTO from(AbilityScore entity) {
        return new AbilityScoreDTO(entity.getAbillityScore(), entity.modifier());
    }
}