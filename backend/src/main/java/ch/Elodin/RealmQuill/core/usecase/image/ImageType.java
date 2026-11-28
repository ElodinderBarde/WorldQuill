package ch.Elodin.RealmQuill.core.usecase.image;

import java.util.Arrays;
import java.util.Optional;

/** Image formats that the application stores. */
public enum ImageType {
    PNG("image/png", "png"),
    JPEG("image/jpeg", "jpg"),
    WEBP("image/webp", "webp");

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
}
