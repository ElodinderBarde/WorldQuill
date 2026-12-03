package ch.Elodin.RealmQuill.core.framework.image;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DatabaseImageStorageTest {

    private final ImageBlobRepository repository = mock(ImageBlobRepository.class);
    private final DatabaseImageStorage storage = new DatabaseImageStorage(repository,
            Clock.fixed(Instant.EPOCH, ZoneOffset.UTC));

    @Test
    void store_writesBytesAndMediaType_underNewKey() {
        when(repository.save(any())).thenAnswer(call -> call.getArgument(0));
        final ArgumentCaptor<ImageBlob> saved = ArgumentCaptor.forClass(ImageBlob.class);

        final String key = storage.store(new StoredImage(new byte[] {7, 8}, ImageType.PNG));

        verify(repository).save(saved.capture());
        assertTrue(key.matches("[0-9a-f-]{36}\\.png"), key);
        assertEquals("image/png", saved.getValue().getMediaType());
        assertArrayEquals(new byte[] {7, 8}, saved.getValue().getContent());
        assertEquals(Instant.EPOCH, saved.getValue().getCreatedAt());
    }

    @Test
    void load_mapsMediaType_unknownTypeCountsAsMissing() {
        when(repository.findById("a.webp")).thenReturn(Optional.of(blob("image/webp")));
        when(repository.findById("b.gif")).thenReturn(Optional.of(blob("image/gif")));
        when(repository.findById("fehlt")).thenReturn(Optional.empty());

        assertEquals(Optional.of(new StoredImage(new byte[] {1}, ImageType.WEBP)), storage.load("a.webp"));
        assertEquals(Optional.empty(), storage.load("b.gif"));
        assertEquals(Optional.empty(), storage.load("fehlt"));
    }

    private static ImageBlob blob(String mediaType) {
        final ImageBlob blob = new ImageBlob();
        blob.setMediaType(mediaType);
        blob.setContent(new byte[] {1});
        return blob;
    }
}
