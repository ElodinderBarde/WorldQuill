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
    void shopInteriorsAreCollected() {
        final GalleryImage added = gallery.add(ImageSubject.SHOP_INTERIOR, SHOP_ID, PICTURE, " Schankraum ");

        assertEquals("Schankraum", added.getCaption());
        verify(gateway, never()).findBySubject(ImageSubject.SHOP_INTERIOR, SHOP_ID);
        verify(gateway, never()).delete(any());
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

    private static GalleryImage image(ImageSubject subject, int subjectId, String key) {
        final GalleryImage image = new GalleryImage();
        image.setSubject(subject);
        image.setSubjectId(subjectId);
        image.setImageKey(key);
        return image;
    }
}
