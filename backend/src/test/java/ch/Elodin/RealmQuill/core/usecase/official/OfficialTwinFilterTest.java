package ch.Elodin.RealmQuill.core.usecase.official;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class OfficialTwinFilterTest {

    private record Row(int id, Integer officialRef) {
    }

    private static final Row SRD = new Row(10, null);
    private static final Row OTHER_SRD = new Row(11, null);
    private static final Row BOOK = new Row(1, 10);

    private final OfficialTwinFilter filter = new OfficialTwinFilter();

    @Test
    void aVisibleBookRowHidesItsTwin() {
        assertEquals(List.of(BOOK, OTHER_SRD),
                filter.withoutTwins(List.of(BOOK, SRD, OTHER_SRD), Row::id, List.of(BOOK), Row::officialRef));
    }

    @Test
    void withoutVisibleBookRow_theTwinStays() {
        assertEquals(List.of(SRD, OTHER_SRD),
                filter.withoutTwins(List.of(SRD, OTHER_SRD), Row::id, List.of(), Row::officialRef));
    }
}
