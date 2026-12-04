package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.catalog.entity.CatalogKind;
import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogGateway;
import ch.Elodin.RealmQuill.slices.catalog.usecase.HiddenCatalogInteractor;
import ch.Elodin.RealmQuill.slices.catalog.usecase.model.CatalogListing;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.sourceaccess.entity.SourceGrant;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MonsterInteractorTest {

    private static final String OFFICIAL_BOOK = "DnD5e_-_Monsterhandbuch";
    private static final int OWN_ID = 1;
    private static final int HIDDEN_ID = 2;
    private static final int OFFICIAL_ID = 3;
    private static final int SRD_ID = 4;

    private MonsterGateway monsterGateway;
    private SourceAccessInteractor sourceAccess;
    private HiddenCatalogGateway hiddenGateway;
    private MonsterInteractor interactor;

    private final Monster own = monster(OWN_ID, "Sumpfgeist", SourceGrant.OWN_CREATIONS);
    private final Monster hidden = monster(HIDDEN_ID, "Testdrache", null);
    private final Monster official = monster(OFFICIAL_ID, "Aboleth", OFFICIAL_BOOK);

    @BeforeEach
    void setUp() {
        monsterGateway = mock(MonsterGateway.class);
        sourceAccess = mock(SourceAccessInteractor.class);
        hiddenGateway = mock(HiddenCatalogGateway.class);
        // A user without grant: the real rule of SourceGrant decides.
        final SourceGrant noGrant = SourceGrant.of(List.of(), List.of());
        when(sourceAccess.visible(org.mockito.ArgumentMatchers.<List<Monster>>any(), any()))
                .thenAnswer(call -> call.<List<Monster>>getArgument(0).stream()
                        .filter(monster -> noGrant.allows(monster.getSourceBook())).toList());
        when(sourceAccess.mayRead(any())).thenAnswer(call -> noGrant.allows(call.getArgument(0)));
        when(monsterGateway.findAll()).thenReturn(List.of(own, hidden, official));
        when(hiddenGateway.findEntryIds(CatalogKind.MONSTER)).thenReturn(Set.of(HIDDEN_ID));
        interactor = new MonsterInteractor(monsterGateway, sourceAccess, new HiddenCatalogInteractor(hiddenGateway));
    }

    @Test
    void getAll_showsOwnMonstersOfEveryUser_withoutOfficialBooksAndHiddenOnes() {
        assertEquals(List.of(own), interactor.getAll());
    }

    @Test
    void getCatalog_keepsHiddenMonstersWithTheirMark() {
        final CatalogListing<Monster> catalog = interactor.getCatalog();

        assertEquals(List.of(own, hidden), catalog.entries());
        assertTrue(catalog.isHidden(HIDDEN_ID));
    }

    @Test
    void getBooks_includesTheSourcesOfHiddenMonsters() {
        when(monsterGateway.findAll()).thenReturn(List.of(own, monster(HIDDEN_ID, "Testdrache", "Fantasy")));
        doAnswer(call -> call.getArgument(0)).when(sourceAccess).visible(org.mockito.ArgumentMatchers.<List<Monster>>any(), any());

        assertEquals(List.of(SourceGrant.OWN_CREATIONS, "Fantasy"), interactor.getBooks());
    }

    @Test
    void setHidden_ofAMonsterOfABookWithoutGrant_isNotFound() {
        when(monsterGateway.getById(OFFICIAL_ID)).thenReturn(official);

        assertThrows(NotFoundException.class, () -> interactor.setHidden(OFFICIAL_ID, true));
        verify(hiddenGateway, never()).save(any());
    }

    @Test
    void getAll_withoutGrantForTheBook_showsTheOfficialTwin() {
        final Monster srd = monster(SRD_ID, "Aboleth", OfficialRules.SOURCE_NAME);
        official.setOfficialRefId(SRD_ID);
        when(monsterGateway.findAll()).thenReturn(List.of(own, official, srd));
        when(monsterGateway.findLinkedToOfficial()).thenReturn(List.of(official));

        assertEquals(List.of(own, srd), interactor.getAll());
    }

    @Test
    void getAll_withGrantForTheBook_hidesTheOfficialTwin_alsoInASearch() {
        final Monster srd = monster(SRD_ID, "Aboleth", OfficialRules.SOURCE_NAME);
        official.setOfficialRefId(SRD_ID);
        doAnswer(call -> call.getArgument(0)).when(sourceAccess).visible(org.mockito.ArgumentMatchers.<List<Monster>>any(), any());
        when(monsterGateway.findAll()).thenReturn(List.of(own, official, srd));
        when(monsterGateway.findLinkedToOfficial()).thenReturn(List.of(official));
        // The search finds only the official row: the twin must still disappear.
        when(monsterGateway.findByNameContainingIgnoreCase("Abo")).thenReturn(List.of(srd));

        assertEquals(List.of(own, official), interactor.getAll());
        assertEquals(List.of(), interactor.searchByName("Abo"));
    }

    @Test
    void create_withTheOfficialSource_isRejected() {
        final Monster forged = monster(0, "Falscher Drache", " " + OfficialRules.SOURCE_NAME.toLowerCase() + " ");

        assertThrows(IllegalArgumentException.class, () -> interactor.create(forged));
        verify(monsterGateway, never()).save(any());
    }

    private static Monster monster(int id, String name, String sourceBook) {
        final Monster monster = new Monster();
        monster.setId(id);
        monster.setMonsterName(name);
        monster.setSourceBook(sourceBook);
        return monster;
    }
}
