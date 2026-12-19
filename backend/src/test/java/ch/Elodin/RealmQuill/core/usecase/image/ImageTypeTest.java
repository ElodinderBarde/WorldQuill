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

    @Test
    void formatFromMagicBytes() {
        final byte[] png = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 0};
        final byte[] jpeg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0};
        final byte[] webp = {'R', 'I', 'F', 'F', 1, 2, 3, 4, 'W', 'E', 'B', 'P', 'V'};
        final byte[] wave = {'R', 'I', 'F', 'F', 1, 2, 3, 4, 'W', 'A', 'V', 'E'};
        final byte[] html = "<html>".getBytes(java.nio.charset.StandardCharsets.US_ASCII);

        assertEquals(Optional.of(ImageType.PNG), ImageType.ofContent(png));
        assertEquals(Optional.of(ImageType.JPEG), ImageType.ofContent(jpeg));
        assertEquals(Optional.of(ImageType.WEBP), ImageType.ofContent(webp));
        assertEquals(Optional.empty(), ImageType.ofContent(wave));
        assertEquals(Optional.empty(), ImageType.ofContent(html));
        assertEquals(Optional.empty(), ImageType.ofContent(new byte[] {(byte) 0xFF}));
        assertEquals(Optional.empty(), ImageType.ofContent(null));
        assertEquals(Optional.of(ImageType.GIF), ImageType.ofContent(new byte[] {'G', 'I', 'F', '8', '9', 'a'}));
    }
}
