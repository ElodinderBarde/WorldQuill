package ch.Elodin.RealmQuill.slices.combat.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.combat.entity.Encounter;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterCategory;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterGroup;
import ch.Elodin.RealmQuill.slices.combat.entity.EncounterWave;
import ch.Elodin.RealmQuill.slices.combat.usecase.model.EncounterRequest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class EncounterInteractorTest {

    private static final int CATEGORY_ID = 2;
    private static final int QUEST_ID = 7;
    private static final int UNKNOWN_QUEST_ID = 8;
    private static final int GOBLINS = 4;
    private static final int GOBLIN_ARMOR = 15;
    private static final int GOBLIN_DEXTERITY = 2;
    private static final EncounterGroup GOBLIN_GROUP =
            new EncounterGroup(" Goblin ", null, GOBLINS, " 2w6 ", GOBLIN_ARMOR, GOBLIN_DEXTERITY);

    private final EncounterGateway encounterGateway = mock(EncounterGateway.class);
    private final EncounterCategoryGateway categoryGateway = mock(EncounterCategoryGateway.class);
    private final EntityGatewayCatalog catalog = mock(EntityGatewayCatalog.class);
    @SuppressWarnings("unchecked")
    private final EntityGateway<Quest, Integer> questGateway = mock(EntityGateway.class);
    private final EncounterInteractor interactor = new EncounterInteractor(encounterGateway, categoryGateway, catalog);
    private final EncounterCategory category = new EncounterCategory();
    private final Quest quest = new Quest();

    @BeforeEach
    void setUp() {
        when(catalog.<Quest, Integer>gatewayFor(Quest.class)).thenReturn(questGateway);
        when(questGateway.getById(QUEST_ID)).thenReturn(quest);
        when(questGateway.getById(UNKNOWN_QUEST_ID)).thenThrow(new NotFoundException("Quest", UNKNOWN_QUEST_ID));
        when(categoryGateway.getById(CATEGORY_ID)).thenReturn(category);
        when(encounterGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    private static EncounterRequest request(List<EncounterWave> waves) {
        return new EncounterRequest("Hinterhalt", null, null, waves);
    }

    private static List<EncounterWave> oneWave(EncounterGroup group) {
        return List.of(new EncounterWave(null, List.of(group)));
    }

    @Test
    void createStoresTheWavesInNormalForm() {
        interactor.create(new EncounterRequest(" Hinterhalt am Pass ", CATEGORY_ID, QUEST_ID,
                List.of(new EncounterWave(" Vorhut ", List.of(GOBLIN_GROUP)),
                        new EncounterWave(null, List.of(new EncounterGroup("Hobgoblin", null, 1, "11", null, null))))));

        final ArgumentCaptor<Encounter> saved = ArgumentCaptor.forClass(Encounter.class);
        verify(encounterGateway).save(saved.capture());
        final Encounter encounter = saved.getValue();
        assertEquals("Hinterhalt am Pass", encounter.getName());
        assertSame(category, encounter.getCategory());
        assertSame(quest, encounter.getQuest());
        assertEquals("Vorhut", encounter.getWaves().get(0).name());
        assertEquals(new EncounterGroup("Goblin", null, GOBLINS, "2d6", GOBLIN_ARMOR, GOBLIN_DEXTERITY),
                encounter.getWaves().get(0).groups().get(0));
        assertNull(encounter.getWaves().get(1).name());
    }

    @Test
    void categoryAndQuestAreOptional() {
        interactor.create(request(oneWave(GOBLIN_GROUP)));

        final ArgumentCaptor<Encounter> saved = ArgumentCaptor.forClass(Encounter.class);
        verify(encounterGateway).save(saved.capture());
        assertNull(saved.getValue().getCategory());
        assertNull(saved.getValue().getQuest());
    }

    @Test
    void invalidEncountersAreRefused() {
        final EncounterWave emptyWave = new EncounterWave("Leer", List.of());
        final List<EncounterWave> tooManyWaves =
                Collections.nCopies(EncounterWaveRules.MAX_WAVES + 1, new EncounterWave(null, List.of(GOBLIN_GROUP)));

        assertThrows(IllegalArgumentException.class, () -> interactor.create(new EncounterRequest(" ", null, null, oneWave(GOBLIN_GROUP))));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(request(List.of())));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(request(null)));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(request(List.of(emptyWave))));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(request(tooManyWaves)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(request(oneWave(new EncounterGroup(" ", null, 1, null, null, null)))));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(request(oneWave(new EncounterGroup("Ork", null, 0, null, null, null)))));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(request(
                oneWave(new EncounterGroup("Ork", null, EncounterWaveRules.MAX_COUNT + 1, null, null, null)))));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.create(request(oneWave(new EncounterGroup("Ork", null, 1, "2d8x", null, null)))));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(request(
                oneWave(new EncounterGroup("Ork", null, 1, null, EncounterWaveRules.MAX_ARMOR_CLASS + 1, null)))));
        assertThrows(IllegalArgumentException.class, () -> interactor.create(request(
                oneWave(new EncounterGroup("Ork", null, 1, null, null, EncounterWaveRules.MIN_INITIATIVE_BONUS - 1)))));
        assertThrows(NotFoundException.class,
                () -> interactor.create(new EncounterRequest("A", null, UNKNOWN_QUEST_ID, oneWave(GOBLIN_GROUP))));
        verify(encounterGateway, never()).save(any());
    }
}
