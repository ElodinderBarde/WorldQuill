package ch.Elodin.RealmQuill.slices.monster.usecase.model;

import java.nio.file.Path;

/**
 * PDF file of a source book. version changes when the content changes (new upload, new file of the admin);
 * it is the key of the page cache and of the ETag. It contains no user input.
 */
public record SourceBookFile(Path file, String version) {
}
