package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;
import org.junit.jupiter.api.Test;

import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SourceBookInteractorTest {

    private static final String BOOK = "DnD5e_-_Monsterhandbuch";
    private static final int MONSTER_ID = 7;
    private static final int PAGE = 14;
    private static final int NEXT_PAGE = 15;

    private final OwnSourceBookInteractor ownBooks = mock(OwnSourceBookInteractor.class);
    private final SourceBookStorage sharedBooks = mock(SourceBookStorage.class);
    private final SourceAccessInteractor sourceAccess = mock(SourceAccessInteractor.class);
    private final MonsterInteractor monsters = mock(MonsterInteractor.class);
    private final SourceBookPages pages = mock(SourceBookPages.class);
    private final OfficialRulesBook officialRules = mock(OfficialRulesBook.class);
    private final SourceBookInteractor interactor =
            new SourceBookInteractor(ownBooks, sharedBooks, sourceAccess, monsters, pages, officialRules);

    private final SourceBookFile own = new SourceBookFile(Path.of("eigen.pdf"), "own:eigen.pdf");
    private final SourceBookFile shared = new SourceBookFile(Path.of("geteilt.pdf"), "shared:geteilt.pdf");

    @Test
    void book_ownCopyFirst() {
        when(ownBooks.locate(BOOK)).thenReturn(Optional.of(own));

        assertSame(own, interactor.book(BOOK));
        verify(sharedBooks, never()).locate(any());
    }

    @Test
    void book_sharedCopyOnlyWithGrant() {
        when(ownBooks.locate(BOOK)).thenReturn(Optional.empty());
        when(sharedBooks.locate(BOOK)).thenReturn(Optional.of(shared));
        when(sourceAccess.mayRead(BOOK)).thenReturn(false);

        assertThrows(NotFoundException.class, () -> interactor.book(BOOK));

        when(sourceAccess.mayRead(BOOK)).thenReturn(true);
        assertSame(shared, interactor.book(BOOK));
    }

    @Test
    void book_officialRules_withoutGrantAndNotReplaceableByAnOwnCopy() {
        final SourceBookFile official = new SourceBookFile(Path.of("official-rules.pdf"), "official:1");
        when(officialRules.file()).thenReturn(official);

        assertSame(official, interactor.book(" " + OfficialRules.SOURCE_NAME.toUpperCase() + " "));
        verify(ownBooks, never()).locate(any());
        verify(sourceAccess, never()).mayRead(any());
    }

    @Test
    void pagesOf_cutsThePagesOfTheMonsterOutOfItsBook() {
        final Path cut = Path.of("seiten.pdf");
        when(monsters.getVisible(MONSTER_ID)).thenReturn(monster(NEXT_PAGE, PAGE));
        when(ownBooks.locate(BOOK)).thenReturn(Optional.of(own));
        when(pages.extract(own, List.of(PAGE, NEXT_PAGE))).thenReturn(cut);

        assertEquals(cut, interactor.pagesOf(MONSTER_ID));
    }

    @Test
    void pagesOf_aMonsterWithoutPages_isABadRequest() {
        when(monsters.getVisible(MONSTER_ID)).thenReturn(monster(null, null));

        assertThrows(IllegalArgumentException.class, () -> interactor.pagesOf(MONSTER_ID));
        verify(pages, never()).extract(any(), any());
    }

    private static Monster monster(Integer page1, Integer page2) {
        final Monster monster = new Monster();
        monster.setSourceBook(BOOK);
        monster.setPage1(page1);
        monster.setPage2(page2);
        return monster;
    }
}
