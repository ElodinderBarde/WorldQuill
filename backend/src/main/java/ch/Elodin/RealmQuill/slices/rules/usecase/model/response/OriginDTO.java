package ch.Elodin.RealmQuill.slices.rules.usecase.model.response;

import ch.Elodin.RealmQuill.slices.rules.entity.OriginKind;

public record OriginDTO(int id, String nameDe, String nameEn, OriginKind kind, String facts, String text, int page) {
}
