package ch.Elodin.RealmQuill.core.usecase.image;

import java.util.Arrays;
import java.util.Optional;

/** Image formats that the application stores. */
public enum ImageType {
    PNG("image/png", "png"),
    JPEG("image/jpeg", "jpg"),
    WEBP("image/webp", "webp");

    private static final String JPEG_LONG_EXTENSION = "jpeg";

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
}
