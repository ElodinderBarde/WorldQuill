package ch.Elodin.RealmQuill.slices.monster.usecase;

import ch.Elodin.RealmQuill.slices.monster.entity.OwnSourceBook;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OwnSourceBookInteractorTest {

    private static final String MONSTER_BOOK = "DnD5e_-_Monsterhandbuch";
    private static final long MEGABYTE = 1024L * 1024L;
    private static final byte[] PDF = "%PDF-1.7 Inhalt".getBytes(StandardCharsets.US_ASCII);

    private final OwnSourceBookGateway gateway = mock(OwnSourceBookGateway.class);
    private final SourceBookFiles files = mock(SourceBookFiles.class);
    private final SourceBookPages pages = mock(SourceBookPages.class);
    private final OwnSourceBookInteractor ownBooks = new OwnSourceBookInteractor(gateway, files, pages,
            Clock.fixed(Instant.parse("2026-12-04T12:00:00Z"), ZoneOffset.UTC));

    @BeforeEach
    void setUp() {
        when(files.store(any())).thenReturn("neu.pdf");
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(gateway.findAllOrderedByName()).thenReturn(List.of());
        when(gateway.findByName(any())).thenReturn(Optional.empty());
    }

    @Test
    void add_storesThePdf_withTrimmedName() {
        final OwnSourceBook book = ownBooks.add(" " + MONSTER_BOOK + " ", PDF.length, pdf());

        assertEquals(MONSTER_BOOK, book.getName());
        assertEquals("neu.pdf", book.getFileKey());
        assertEquals(PDF.length, book.getSizeBytes());
    }

    @Test
    void add_keepsTheWholeContent_afterTheSignatureCheck() {
        final byte[][] stored = new byte[1][];
        when(files.store(any())).thenAnswer(call -> {
            stored[0] = call.<InputStream>getArgument(0).readAllBytes();
            return "neu.pdf";
        });

        ownBooks.add(MONSTER_BOOK, PDF.length, pdf());

        assertArrayEquals(PDF, stored[0]);
    }

    @Test
    void add_withoutPdfSignature_isRejected_andNothingIsStored() {
        final InputStream text = new ByteArrayInputStream("kein pdf".getBytes(StandardCharsets.US_ASCII));

        assertThrows(IllegalArgumentException.class, () -> ownBooks.add(MONSTER_BOOK, PDF.length, text));
        verify(files, never()).store(any());
    }

    @Test
    void add_overTheFileLimit_orEmpty_isRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> ownBooks.add(MONSTER_BOOK, OwnSourceBookInteractor.MAX_FILE_BYTES + 1, pdf()));
        assertThrows(IllegalArgumentException.class, () -> ownBooks.add(MONSTER_BOOK, 0, pdf()));
        verify(files, never()).store(any());
    }

    @Test
    void add_withInvalidName_isRejected() {
        assertThrows(IllegalArgumentException.class, () -> ownBooks.add("  ", PDF.length, pdf()));
        assertThrows(IllegalArgumentException.class, () -> ownBooks.add("a/b", PDF.length, pdf()));
        assertThrows(IllegalArgumentException.class, () -> ownBooks.add("a\\b", PDF.length, pdf()));
        assertThrows(IllegalArgumentException.class,
                () -> ownBooks.add("x".repeat(OwnSourceBook.MAX_NAME_LENGTH + 1), PDF.length, pdf()));
    }

    @Test
    void add_overTheQuota_isRejected() {
        when(gateway.findAllOrderedByName()).thenReturn(List.of(book(1L, "A", "a.pdf", 450 * MEGABYTE)));

        assertThrows(IllegalArgumentException.class, () -> ownBooks.add(MONSTER_BOOK, 60 * MEGABYTE, pdf()));
        verify(files, never()).store(any());
    }

    @Test
    void add_withTheSameName_replacesTheFile_andItsSizeDoesNotCountTwice() {
        final OwnSourceBook existing = book(1L, MONSTER_BOOK, "alt.pdf", 450 * MEGABYTE);
        when(gateway.findAllOrderedByName()).thenReturn(List.of(existing));
        when(gateway.findByName(MONSTER_BOOK)).thenReturn(Optional.of(existing));

        final OwnSourceBook replaced = ownBooks.add(MONSTER_BOOK, 90 * MEGABYTE, pdf());

        assertEquals("neu.pdf", replaced.getFileKey());
        assertEquals(90 * MEGABYTE, replaced.getSizeBytes());
        verify(files).delete("alt.pdf");
    }

    @Test
    void add_whenSavingFails_removesTheNewFile() {
        when(gateway.save(any())).thenThrow(new IllegalStateException("db"));

        assertThrows(IllegalStateException.class, () -> ownBooks.add(MONSTER_BOOK, PDF.length, pdf()));
        verify(files).delete("neu.pdf");
    }

    @Test
    void booksWithoutFile_countNoSpace_andCannotBeOpened() {
        final OwnSourceBook fromBackup = book(2L, MONSTER_BOOK, null, 80 * MEGABYTE);
        when(gateway.findAllOrderedByName()).thenReturn(List.of(fromBackup, book(3L, "B", "b.pdf", 5 * MEGABYTE)));
        when(gateway.findByName(MONSTER_BOOK)).thenReturn(Optional.of(fromBackup));

        assertEquals(5 * MEGABYTE, ownBooks.usedBytes());
        assertEquals(List.of("B"), ownBooks.availableNames());
        assertTrue(ownBooks.locate(MONSTER_BOOK).isEmpty());
        verify(files, never()).locate(any());
    }

    @Test
    void delete_removesRowAndFile() {
        final OwnSourceBook existing = book(4L, MONSTER_BOOK, "weg.pdf", MEGABYTE);
        when(gateway.getById(4L)).thenReturn(existing);

        ownBooks.delete(4L);

        verify(gateway).delete(existing);
        verify(files).delete("weg.pdf");
    }

    @Test
    void delete_removesTheCutPagesOfTheBook() {
        final OwnSourceBook existing = book(5L, MONSTER_BOOK, "weg.pdf", MEGABYTE);
        final SourceBookFile file = new SourceBookFile(Path.of("weg.pdf"), "own:weg.pdf");
        when(gateway.getById(5L)).thenReturn(existing);
        when(files.locate("weg.pdf")).thenReturn(Optional.of(file));

        ownBooks.delete(5L);

        verify(pages).evict(file);
    }

    private static InputStream pdf() {
        return new ByteArrayInputStream(PDF);
    }

    private static OwnSourceBook book(long id, String name, String fileKey, long sizeBytes) {
        final OwnSourceBook book = new OwnSourceBook();
        book.setId(id);
        book.setName(name);
        book.setFileKey(fileKey);
        book.setSizeBytes(sizeBytes);
        return book;
    }
}
