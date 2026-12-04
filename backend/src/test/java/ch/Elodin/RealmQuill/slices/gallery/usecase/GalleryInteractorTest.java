package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GalleryInteractorTest {

    private static final int CLAN_ID = 3;
    private static final int SHOP_ID = 8;
    private static final StoredImage PICTURE = new StoredImage(new byte[] {1, 2, 3}, ImageType.PNG);

    private final GalleryImageGateway gateway = mock(GalleryImageGateway.class);
    private final ImageStorage storage = mock(ImageStorage.class);
    private final ImageSubjectCheck subjectCheck = mock(ImageSubjectCheck.class);
    private final GalleryImageRemovalListener removalListener = mock(GalleryImageRemovalListener.class);
    private final GalleryInteractor gallery = new GalleryInteractor(gateway, storage, subjectCheck,
            Clock.fixed(Instant.parse("2026-12-02T12:00:00Z"), ZoneOffset.UTC), List.of(removalListener));

    @BeforeEach
    void setUp() {
        when(storage.store(any())).thenReturn("neu.png");
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void aSingleSubjectKeepsOnlyTheNewImage() {
        final GalleryImage oldCrest = image(ImageSubject.CLAN_CREST, CLAN_ID, "alt.png");
        when(gateway.findBySubject(ImageSubject.CLAN_CREST, CLAN_ID)).thenReturn(List.of(oldCrest));

        final GalleryImage crest = gallery.add(ImageSubject.CLAN_CREST, CLAN_ID, PICTURE, "  ");

        assertEquals("neu.png", crest.getImageKey());
        assertNull(crest.getCaption());
        verify(removalListener).beforeImageRemoved(oldCrest);
        verify(gateway).delete(oldCrest);
        verify(storage).delete("alt.png");
    }

    @Test
    void shopInteriorsAreCollected_andANewFloorComesLast() {
        final GalleryImage cellar = floor(11L, 0);
        final GalleryImage attic = floor(12L, 4);
        when(gateway.findBySubject(ImageSubject.SHOP_INTERIOR, SHOP_ID)).thenReturn(List.of(cellar, attic));

        final GalleryImage added = gallery.add(ImageSubject.SHOP_INTERIOR, SHOP_ID, PICTURE, " Schankraum ");

        assertEquals("Schankraum", added.getCaption());
        assertEquals(5, added.getSortOrder());
        verify(gateway, never()).delete(any());
    }

    @Test
    void theFirstFloorHasOrderZero() {
        when(gateway.findBySubject(ImageSubject.SHOP_INTERIOR, SHOP_ID)).thenReturn(List.of());

        assertEquals(0, gallery.add(ImageSubject.SHOP_INTERIOR, SHOP_ID, PICTURE, null).getSortOrder());
    }

    @Test
    void reorder_numbersTheFloorsInTheGivenOrder() {
        final GalleryImage ground = floor(11L, 0);
        final GalleryImage cellar = floor(12L, 1);
        final GalleryImage attic = floor(13L, 2);
        when(gateway.findBySubject(ImageSubject.SHOP_INTERIOR, SHOP_ID)).thenReturn(List.of(ground, cellar, attic));

        final List<GalleryImage> ordered = gallery.reorder(ImageSubject.SHOP_INTERIOR, SHOP_ID, List.of(12L, 11L, 13L));

        assertEquals(List.of(cellar, ground, attic), ordered);
        assertEquals(0, cellar.getSortOrder());
        assertEquals(1, ground.getSortOrder());
        assertEquals(2, attic.getSortOrder());
        verify(gateway).save(cellar);
    }

    @Test
    void reorder_withAMissingDoubleOrForeignImage_isRejected_andNothingIsSaved() {
        when(gateway.findBySubject(ImageSubject.SHOP_INTERIOR, SHOP_ID)).thenReturn(List.of(floor(11L, 0), floor(12L, 1)));

        assertThrows(IllegalArgumentException.class, () -> gallery.reorder(ImageSubject.SHOP_INTERIOR, SHOP_ID, List.of(11L)));
        assertThrows(IllegalArgumentException.class, () -> gallery.reorder(ImageSubject.SHOP_INTERIOR, SHOP_ID, List.of(11L, 11L)));
        assertThrows(IllegalArgumentException.class, () -> gallery.reorder(ImageSubject.SHOP_INTERIOR, SHOP_ID, List.of(11L, 99L)));
        assertThrows(IllegalArgumentException.class, () -> gallery.reorder(ImageSubject.SHOP_INTERIOR, SHOP_ID, null));
        verify(gateway, never()).save(any());
    }

    @Test
    void rename_trimsTheCaption_andAnEmptyCaptionRemovesIt() {
        final GalleryImage ground = floor(11L, 0);
        when(gateway.getById(11L)).thenReturn(ground);

        assertEquals("Erdgeschoss", gallery.rename(11L, " Erdgeschoss ").getCaption());
        assertNull(gallery.rename(11L, " ").getCaption());
    }

    @Test
    void anInvisibleSubjectIsRejected_andNothingIsStored() {
        doThrow(new NotFoundException("Shop", SHOP_ID)).when(subjectCheck).requireVisible(ImageSubject.SHOP_INTERIOR, SHOP_ID);

        assertThrows(NotFoundException.class, () -> gallery.add(ImageSubject.SHOP_INTERIOR, SHOP_ID, PICTURE, null));
        verify(storage, never()).store(any());
    }

    @Test
    void tooLongCaption_isRejected() {
        final String caption = "x".repeat(GalleryImage.MAX_CAPTION_LENGTH + 1);

        assertThrows(IllegalArgumentException.class, () -> gallery.add(ImageSubject.MONSTER, 1, PICTURE, caption));
    }

    @Test
    void contentComesFromTheStorage() {
        final GalleryImage entry = image(ImageSubject.MONSTER, 1, "drache.png");
        when(gateway.getById(5L)).thenReturn(entry);
        when(storage.load("drache.png")).thenReturn(Optional.of(PICTURE));

        assertEquals(PICTURE, gallery.content(5L));
    }

    private static GalleryImage floor(long id, int sortOrder) {
        final GalleryImage floor = image(ImageSubject.SHOP_INTERIOR, SHOP_ID, "stock" + id + ".png");
        floor.setId(id);
        floor.setSortOrder(sortOrder);
        return floor;
    }

    private static GalleryImage image(ImageSubject subject, int subjectId, String key) {
        final GalleryImage image = new GalleryImage();
        image.setSubject(subject);
        image.setSubjectId(subjectId);
        image.setImageKey(key);
        return image;
    }
}
