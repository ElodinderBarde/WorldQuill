package ch.Elodin.RealmQuill.slices.monster.framework.storage;

import ch.Elodin.RealmQuill.slices.monster.usecase.OfficialRulesBook;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.SourceBookFile;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

/**
 * Copies resources/srd/official-rules.pdf once into a folder: PDFBox and the page cache work with files, and a
 * file in the jar is not one. A new build with another PDF has another size and is copied again.
 */
@Component
public class ClasspathOfficialRulesBook implements OfficialRulesBook {

    private static final String RESOURCE = "srd/official-rules.pdf";
    private static final String FILE_NAME = "official-rules.pdf";
    private static final String VERSION_PREFIX = "official:";

    private final Path file;

    public ClasspathOfficialRulesBook(@Value("${app.official-rules.directory}") String directory) {
        this.file = Path.of(directory).toAbsolutePath().normalize().resolve(FILE_NAME);
    }

    @Override
    public synchronized SourceBookFile file() {
        try {
            final ClassPathResource resource = new ClassPathResource(RESOURCE);
            final long size = resource.contentLength();
            if (!Files.isRegularFile(file) || Files.size(file) != size) {
                copy(resource);
            }
            return new SourceBookFile(file, VERSION_PREFIX + size);
        } catch (IOException e) {
            throw new UncheckedIOException("Offizielle Grundregeln: PDF nicht verfügbar", e);
        }
    }

    // Copy to a temporary file first: a request during the copy must not read half a PDF.
    private void copy(ClassPathResource resource) throws IOException {
        Files.createDirectories(file.getParent());
        final Path partial = file.resolveSibling(FILE_NAME + ".part");
        try (InputStream input = resource.getInputStream()) {
            Files.copy(input, partial, StandardCopyOption.REPLACE_EXISTING);
        }
        Files.move(partial, file, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }
}
