package ch.Elodin.RealmQuill.core.usecase.image;

import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ImageTypeTest {

    @Test
    void formatFromFileName() {
        assertEquals(Optional.of(ImageType.JPEG), ImageType.ofFileName("Karte.JPEG"));
        assertEquals(Optional.of(ImageType.JPEG), ImageType.ofFileName("karte.jpg"));
        assertEquals(Optional.of(ImageType.WEBP), ImageType.ofFileName("wappen.v2.webp"));
        assertEquals(Optional.empty(), ImageType.ofFileName("notiz.txt"));
        assertEquals(Optional.empty(), ImageType.ofFileName("ohne-endung"));
        assertEquals(Optional.empty(), ImageType.ofFileName(null));
    }
}
