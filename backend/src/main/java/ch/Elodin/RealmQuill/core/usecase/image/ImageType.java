package ch.Elodin.RealmQuill.core.usecase.image;

import java.util.Arrays;
import java.util.Optional;

/** Image formats that the application stores. */
public enum ImageType {
    PNG("image/png", "png"),
    JPEG("image/jpeg", "jpg"),
    WEBP("image/webp", "webp"),
    /** Animated pictures in notes; they play in the browser without a player. */
    GIF("image/gif", "gif");

    private static final String JPEG_LONG_EXTENSION = "jpeg";
    private static final byte[] PNG_SIGNATURE = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};
    private static final byte[] JPEG_SIGNATURE = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
    private static final byte[] RIFF_SIGNATURE = {'R', 'I', 'F', 'F'};
    private static final byte[] WEBP_SIGNATURE = {'W', 'E', 'B', 'P'};
    // "GIF87a" and "GIF89a" both start with "GIF8".
    private static final byte[] GIF_SIGNATURE = {'G', 'I', 'F', '8'};
    // A WebP file starts with "RIFF", the file size (4 bytes) and then "WEBP".
    private static final int WEBP_SIGNATURE_OFFSET = 8;

    private final String mediaType;
    private final String fileExtension;

    ImageType(String mediaType, String fileExtension) {
        this.mediaType = mediaType;
        this.fileExtension = fileExtension;
    }

    public String mediaType() {
        return mediaType;
    }

    public String fileExtension() {
        return fileExtension;
    }

    public static Optional<ImageType> ofFileExtension(String extension) {
        return Arrays.stream(values()).filter(type -> type.fileExtension.equalsIgnoreCase(extension)).findFirst();
    }

    /** Format from the name of an uploaded file; ".jpeg" counts as JPEG. Empty for other or missing names. */
    public static Optional<ImageType> ofFileName(String fileName) {
        if (fileName == null || fileName.lastIndexOf('.') < 0) {
            return Optional.empty();
        }
        final String extension = fileName.substring(fileName.lastIndexOf('.') + 1);
        return ofFileExtension(JPEG_LONG_EXTENSION.equalsIgnoreCase(extension) ? JPEG.fileExtension : extension);
    }

    /**
     * Format from the first bytes of the content (magic bytes). A file name or a header of a foreign server
     * can lie; the content cannot. Empty for other formats.
     */
    public static Optional<ImageType> ofContent(byte[] content) {
        if (startsWith(content, 0, PNG_SIGNATURE)) {
            return Optional.of(PNG);
        }
        if (startsWith(content, 0, JPEG_SIGNATURE)) {
            return Optional.of(JPEG);
        }
        if (startsWith(content, 0, RIFF_SIGNATURE) && startsWith(content, WEBP_SIGNATURE_OFFSET, WEBP_SIGNATURE)) {
            return Optional.of(WEBP);
        }
        if (startsWith(content, 0, GIF_SIGNATURE)) {
            return Optional.of(GIF);
        }
        return Optional.empty();
    }

    private static boolean startsWith(byte[] content, int offset, byte[] signature) {
        return content != null && content.length >= offset + signature.length
                && Arrays.equals(content, offset, offset + signature.length, signature, 0, signature.length);
    }
}
