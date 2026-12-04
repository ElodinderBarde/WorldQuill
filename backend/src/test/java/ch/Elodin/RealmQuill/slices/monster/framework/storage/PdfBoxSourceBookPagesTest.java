package ch.Elodin.RealmQuill.slices.monster.framework.storage;

import ch.Elodin.RealmQuill.slices.monster.usecase.SourcePageMissingException;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PdfBoxSourceBookPagesTest {

    private static final int PAGE_COUNT = 5;
    private static final Instant NOW = Instant.parse("2026-12-04T12:00:00Z");
    // Each page of the test book has its own width, so a cut page shows which page it was.
    private static final float BASE_WIDTH = 100f;
    private static final float HEIGHT = 200f;

    @TempDir
    Path folder;

    private SourceBookFile book;
    private PdfBoxSourceBookPages pages;

    @BeforeEach
    void setUp() throws Exception {
        final Path file = folder.resolve("buch.pdf");
        try (PDDocument document = new PDDocument()) {
            for (int page = 1; page <= PAGE_COUNT; ++page) {
                document.addPage(new PDPage(new PDRectangle(BASE_WIDTH + page, HEIGHT)));
            }
            document.save(file.toFile());
        }
        book = new SourceBookFile(file, "shared:buch.pdf:1:1");
        pages = new PdfBoxSourceBookPages(folder.resolve("cache"), Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void extract_containsOnlyTheWantedPages_inTheirOrder() throws Exception {
        final Path cut = pages.extract(book, List.of(2, 4));

        try (PDDocument document = Loader.loadPDF(cut.toFile())) {
            assertEquals(2, document.getNumberOfPages());
            assertEquals(BASE_WIDTH + 2, document.getPage(0).getMediaBox().getWidth());
            assertEquals(BASE_WIDTH + 4, document.getPage(1).getMediaBox().getWidth());
        }
    }

    @Test
    void extract_secondCall_usesTheCachedFile() throws Exception {
        final Path first = pages.extract(book, List.of(1));
        Files.setLastModifiedTime(first, FileTime.from(NOW.minus(Duration.ofDays(2))));

        final Path second = pages.extract(book, List.of(1));

        assertEquals(first, second);
        assertEquals(FileTime.from(NOW), Files.getLastModifiedTime(second));
    }

    @Test
    void extract_pageBeyondTheBook_isReportedAndLeavesNoFile() throws Exception {
        final SourcePageMissingException error = assertThrows(SourcePageMissingException.class,
                () -> pages.extract(book, List.of(PAGE_COUNT + 1)));

        assertTrue(error.getMessage().contains("hat " + PAGE_COUNT + " Seiten"));
        try (var files = Files.list(folder.resolve("cache"))) {
            assertEquals(0, files.count());
        }
    }

    @Test
    void evictAndCleanup_removeOnlyTheirFiles() throws Exception {
        final Path ofBook = pages.extract(book, List.of(1));
        final SourceBookFile otherBook = new SourceBookFile(book.file(), "own:anderes.pdf");
        final Path ofOther = pages.extract(otherBook, List.of(2));

        pages.evict(book);
        assertFalse(Files.exists(ofBook));
        assertTrue(Files.exists(ofOther));

        Files.setLastModifiedTime(ofOther, FileTime.from(NOW.minus(Duration.ofDays(31))));
        pages.deleteUnused();
        assertFalse(Files.exists(ofOther));
    }
}
