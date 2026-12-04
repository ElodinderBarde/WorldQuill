package ch.Elodin.RealmQuill.slices.rules.usecase.model.response;

import java.util.List;

public record SpellDTO(int id, String nameDe, String nameEn, int level, String school, List<String> classes,
                       String header, String castingTime, String range, String components, String duration,
                       boolean concentration, boolean ritual, String text, int page) {
}
