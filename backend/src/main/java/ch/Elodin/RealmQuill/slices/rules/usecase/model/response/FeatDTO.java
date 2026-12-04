package ch.Elodin.RealmQuill.slices.rules.usecase.model.response;

import ch.Elodin.RealmQuill.slices.rules.entity.FeatCategory;

public record FeatDTO(int id, String nameDe, String nameEn, FeatCategory category, String header, String text, int page) {
}
