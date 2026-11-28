package ch.Elodin.RealmQuill.slices.generator.usecase.portrait;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Beardstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Haircolor;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Hairstyle;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jackets;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jewellery;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.KleidungQuali;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Trousers;

import org.springframework.stereotype.Component;

import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Describes the look of an NPC for a text-to-image AI. Only visible features go into the prompt;
 * names and notes stay out, so that no campaign text leaves the application.
 * The column race.promt holds an optional style hint per race.
 */
@Component
public class PortraitPromptBuilder {

    private static final String STYLE = "Fantasy character portrait, head and shoulders, painted style, neutral background";
    private static final String PART_SEPARATOR = ". ";

    public String build(Npc npc) {
        return Stream.of(
                        STYLE,
                        person(npc),
                        part("Hair", joined(text(npc.getHaircolor(), Haircolor::getName), text(npc.getHairstyle(), Hairstyle::getName))),
                        part("Beard", text(npc.getBeardstyle(), Beardstyle::getName)),
                        part("Clothing quality", text(npc.getKleidungQuali(), KleidungQuali::getDescription)),
                        part("Wearing", joined(text(npc.getJackets(), Jackets::getName), text(npc.getTrousers(), Trousers::getName))),
                        part("Jewellery", text(npc.getJewellery(), Jewellery::getName)),
                        text(npc.getRace(), Race::getPrompt))
                .filter(PortraitPromptBuilder::hasText)
                .collect(Collectors.joining(PART_SEPARATOR));
    }

    private String person(Npc npc) {
        final String age = npc.getNpc_age() != null ? npc.getNpc_age() + " years old" : null;
        return joined(age, text(npc.getGender(), Gender::getGendername), text(npc.getRace(), Race::getRacename),
                text(npc.getNpcClass(), NpcClass::getClassname));
    }

    private String part(String label, String value) {
        return hasText(value) ? label + ": " + value : null;
    }

    private String joined(String... values) {
        return Stream.of(values).filter(PortraitPromptBuilder::hasText).collect(Collectors.joining(" "));
    }

    private <T> String text(T entry, Function<T, String> value) {
        return entry == null ? null : value.apply(entry);
    }

    private static boolean hasText(String value) {
        return Objects.nonNull(value) && !value.isBlank();
    }
}
