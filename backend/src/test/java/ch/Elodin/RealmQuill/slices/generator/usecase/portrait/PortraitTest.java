package ch.Elodin.RealmQuill.slices.generator.usecase.portrait;

import ch.Elodin.RealmQuill.slices.generator.framework.ai.DisabledPortraitGenerator;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Haircolor;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PortraitTest {

    @Test
    void prompt_describesTheLook_withoutTheName() {
        final Npc npc = new Npc();
        final Race race = new Race();
        race.setRacename("Elf");
        race.setPrompt("pointed ears");
        final Haircolor haircolor = new Haircolor();
        haircolor.setName("silver");
        final Firstname firstname = new Firstname();
        firstname.setFirstname("Lira");
        npc.setRace(race);
        npc.setHaircolor(haircolor);
        npc.setFirstname(firstname);
        npc.setNpc_age(240);

        final String prompt = new PortraitPromptBuilder().build(npc);

        assertTrue(prompt.contains("240 years old Elf"), prompt);
        assertTrue(prompt.contains("Hair: silver"), prompt);
        assertTrue(prompt.endsWith("pointed ears"), prompt);
        assertFalse(prompt.contains("Lira"), prompt);
        assertFalse(prompt.contains("Beard"), prompt);
    }

    @Test
    void withoutProvider_portraitIsUnavailable() {
        final PortraitInteractor interactor = new PortraitInteractor(new DisabledPortraitGenerator());

        assertFalse(interactor.isAvailable());
        assertThrows(PortraitUnavailableException.class, () -> interactor.generate("a portrait"));
    }

    @Test
    void emptyPrompt_isAnInputError() {
        final PortraitInteractor interactor = new PortraitInteractor(new DisabledPortraitGenerator());

        assertThrows(IllegalArgumentException.class, () -> interactor.generate(" "));
    }
}
