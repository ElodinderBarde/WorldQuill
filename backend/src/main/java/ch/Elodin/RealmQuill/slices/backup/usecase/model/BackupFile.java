package ch.Elodin.RealmQuill.slices.backup.usecase.model;

import java.util.Arrays;
import java.util.Objects;

/** Stored file of the Map Maker (asset file, thumbnail, map preview) with its file extension (without dot). */
public record BackupFile(byte[] content, String extension) {

    public BackupFile {
        Objects.requireNonNull(content, "content");
        Objects.requireNonNull(extension, "extension");
        content = content.clone();
    }

    @Override
    public byte[] content() {
        return content.clone();
    }

    // A record compares arrays by reference; files are equal when their bytes are equal.
    @Override
    public boolean equals(Object other) {
        return other instanceof BackupFile file && extension.equals(file.extension) && Arrays.equals(content, file.content);
    }

    @Override
    public int hashCode() {
        return 31 * Arrays.hashCode(content) + extension.hashCode();
    }

    @Override
    public String toString() {
        return "BackupFile[" + content.length + " bytes, " + extension + "]";
    }
}
