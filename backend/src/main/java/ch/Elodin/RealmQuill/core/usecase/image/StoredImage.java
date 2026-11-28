package ch.Elodin.RealmQuill.core.usecase.image;

import java.util.Arrays;
import java.util.Objects;

/** Image content with its format. Used for generated and for loaded images. */
public record StoredImage(byte[] content, ImageType type) {

    public StoredImage {
        Objects.requireNonNull(content, "content");
        Objects.requireNonNull(type, "type");
        content = content.clone();
    }

    @Override
    public byte[] content() {
        return content.clone();
    }

    // A record compares arrays by reference; images are equal when their bytes are equal.
    @Override
    public boolean equals(Object other) {
        return other instanceof StoredImage image && type == image.type && Arrays.equals(content, image.content);
    }

    @Override
    public int hashCode() {
        return 31 * Arrays.hashCode(content) + type.hashCode();
    }

    @Override
    public String toString() {
        return "StoredImage[" + type + ", " + content.length + " bytes]";
    }
}
