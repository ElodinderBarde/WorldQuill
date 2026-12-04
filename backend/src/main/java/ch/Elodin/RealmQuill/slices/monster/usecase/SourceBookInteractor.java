package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.core.entity.OfficialRules;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;

import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

/**
 * Finds the PDF of a source book for the current user: his own copy first, else the shared book of the
 * administrator if he may read it. A book that he may not see answers like a missing book (404).
 */
public class SourceBookInteractor {

    private static final String BOOK = "Quellbuch";

    private final OwnSourceBookInteractor ownBooks;
    private final SourceBookStorage sharedBooks;
    private final SourceAccessInteractor sourceAccess;
    private final MonsterInteractor monsters;
    private final SourceBookPages pages;
    private final OfficialRulesBook officialRules;

    public SourceBookInteractor(OwnSourceBookInteractor ownBooks, SourceBookStorage sharedBooks,
                                SourceAccessInteractor sourceAccess, MonsterInteractor monsters, SourceBookPages pages,
                                OfficialRulesBook officialRules) {
        this.ownBooks = ownBooks;
        this.sharedBooks = sharedBooks;
        this.sourceAccess = sourceAccess;
        this.monsters = monsters;
        this.pages = pages;
        this.officialRules = officialRules;
    }

    /** The whole book. */
    public SourceBookFile book(String bookName) {
        return locate(bookName).orElseThrow(() -> new NotFoundException(BOOK, bookName));
    }

    /** Only the pages of the monster (page1 to page3), in ascending order. */
    public Path pagesOf(int monsterId) {
        final Monster monster = monsters.getVisible(monsterId);
        final List<Integer> sourcePages = monster.sourcePages();
        if (sourcePages.isEmpty()) {
            throw new IllegalArgumentException("Für das Monster sind keine Seiten hinterlegt.");
        }
        return pages.extract(book(monster.getSourceBook()), sourcePages);
    }

    // The official rules come with the application; an own PDF with the same name cannot replace them.
    private Optional<SourceBookFile> locate(String bookName) {
        if (OfficialRules.isOfficial(bookName)) {
            return Optional.of(officialRules.file());
        }
        return ownBooks.locate(bookName)
                .or(() -> sourceAccess.mayRead(bookName) ? sharedBooks.locate(bookName) : Optional.empty());
    }
}
