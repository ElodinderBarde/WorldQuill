package ch.Elodin.RealmQuill.core.usecase.model;

import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PagingModelTest {

    private static final int TOO_LARGE_SIZE = 10_000;
    private static final int PAGE_SIZE = 2;

    @Test
    void pageQuery_missingValues_useFirstPageAndDefaultSize() {
        final PageQuery query = PageQuery.of(null, null);

        assertEquals(0, query.page());
        assertEquals(PageQuery.DEFAULT_SIZE, query.size());
    }

    @Test
    void pageQuery_invalidValues_areCorrected() {
        assertEquals(0, new PageQuery(-1, PAGE_SIZE).page());
        assertEquals(PageQuery.DEFAULT_SIZE, new PageQuery(0, 0).size());
        assertEquals(PageQuery.MAX_SIZE, new PageQuery(0, TOO_LARGE_SIZE).size());
    }

    @Test
    void pageResult_hasNext_onlyBeforeTheLastPage() {
        final long totalItems = 5;

        assertTrue(new PageResult<>(List.of(1, 2), 0, PAGE_SIZE, totalItems).hasNext());
        assertTrue(new PageResult<>(List.of(3, 4), 1, PAGE_SIZE, totalItems).hasNext());
        assertFalse(new PageResult<>(List.of(5), 2, PAGE_SIZE, totalItems).hasNext());
    }

    @Test
    void pageResult_map_keepsPageInformation() {
        final PageResult<String> mapped = new PageResult<>(List.of(1, 2), 1, PAGE_SIZE, 9).map(String::valueOf);

        assertEquals(List.of("1", "2"), mapped.items());
        assertEquals(1, mapped.page());
        assertEquals(PAGE_SIZE, mapped.size());
        assertEquals(9, mapped.totalItems());
    }
}
