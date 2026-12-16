package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteImage;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteImageName;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NoteImageInteractorTest {

    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0};
    private static final long OWNER_ID = 4L;

    private final NoteImageGateway images = mock(NoteImageGateway.class);
    private final ImageStorage storage = mock(ImageStorage.class);
    private final NoteImageReferences references = mock(NoteImageReferences.class);
    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final List<NoteImage> stored = new ArrayList<>();
    private NoteImageInteractor interactor;

    @BeforeEach
    void setUp() {
        final AppUser user = mock(AppUser.class);
        when(user.getId()).thenReturn(OWNER_ID);
        when(currentUser.currentUser()).thenReturn(user);
        when(storage.store(any(StoredImage.class))).thenReturn("key-1");
        when(images.findAll()).thenAnswer(call -> List.copyOf(stored));
        when(images.findByFileName(anyString())).thenAnswer(call -> stored.stream()
                .filter(image -> image.getFileName().equals(call.getArgument(0))).findFirst());
        when(images.save(any())).thenAnswer(call -> {
            stored.add(call.getArgument(0));
            return call.getArgument(0);
        });
        interactor = new NoteImageInteractor(images, storage, references, currentUser,
                Clock.fixed(Instant.parse("2026-12-16T10:00:00Z"), ZoneOffset.UTC));
    }

    @Test
    void theUploadKeepsTheName_aTakenNameGetsANumber_theExtensionFollowsTheContent() {
        assertEquals("Karte Stadt.png", interactor.upload("Karte Stadt.png", PNG).getFileName());
        assertEquals("Karte Stadt-2.png", interactor.upload("Karte Stadt.jpg", PNG).getFileName());
    }

    @Test
    void anUploadThatIsNoImageIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> interactor.upload("text.png", "hallo".getBytes()));
    }

    @Test
    void theNameLosesCharactersThatBreakTheEmbedding() {
        assertEquals("a-b-c.webp", NoteImageName.of("a[b]|c.webp", "webp", name -> false));
        assertEquals("bild.png", NoteImageName.of("  ", "png", name -> false));
        assertEquals("bild.png", NoteImageName.of(null, "png", name -> false));
        assertEquals("x-3.png", NoteImageName.of("x.png", "png", Set.of("x.png", "x-2.png")::contains));
    }

    @Test
    void theCleanUpDeletesOnlyImagesThatNoTextEmbeds() {
        stored.add(new NoteImage("used.png", "key-used", Instant.EPOCH));
        stored.add(new NoteImage("lost.png", "key-lost", Instant.EPOCH));
        when(references.isReferenced(eq(OWNER_ID), eq("used.png"))).thenReturn(true);

        assertEquals(1, interactor.deleteUnused());

        verify(storage).delete("key-lost");
        verify(images).delete(stored.get(1));
    }

    @Test
    void theContentOfAMissingImageIsNotFound() {
        when(storage.load("key-1")).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> interactor.content("fehlt.png"));
    }
}
