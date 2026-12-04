package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import java.nio.file.Path;
import java.util.List;

/** Small PDFs with some pages of a source book, so the browser does not load the whole book. */
public interface SourceBookPages {

    /**
     * PDF with the pages (1 = first page of the file) in this order. The result is kept for the next request.
     *
     * @throws SourcePageMissingException if a page is beyond the end of the book
     */
    Path extract(SourceBookFile book, List<Integer> pages);

    /** Removes the kept pages of this file (the file is replaced or deleted). */
    void evict(SourceBookFile book);
}
