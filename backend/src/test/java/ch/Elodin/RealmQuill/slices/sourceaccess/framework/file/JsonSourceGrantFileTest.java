package ch.Elodin.RealmQuill.slices.sourceaccess.framework.file;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JsonSourceGrantFileTest {

    private static final String MONSTER_MANUAL = "Monster Manual";

    @TempDir
    Path folder;

    @Test
    void readsTheGrantsOfTheUser_andThePublicSources() throws IOException {
        final Path file = write("""
                { "publicSources": ["Homebrew"], "users": { "Mira": ["Monster Manual"], "Tom": ["*"] } }
                """);
        final JsonSourceGrantFile grants = new JsonSourceGrantFile(file, new ObjectMapper());

        assertTrue(grants.grantFor("Mira").allows(MONSTER_MANUAL));
        assertTrue(grants.grantFor("Mira").allows("Homebrew"));
        assertFalse(grants.grantFor("Mira").allows("Dungeon Master's Guide"));
        assertTrue(grants.grantFor("Tom").allows("Dungeon Master's Guide"));
        assertFalse(grants.grantFor("Unbekannt").allows(MONSTER_MANUAL));
        assertTrue(grants.grantFor("Unbekannt").allows("Homebrew"));
    }

    @Test
    void missingOrBrokenFile_grantsOnlyOwnCreations() throws IOException {
        assertFalse(new JsonSourceGrantFile(folder.resolve("fehlt.json"), new ObjectMapper()).grantFor("Mira").allows(MONSTER_MANUAL));

        final JsonSourceGrantFile broken = new JsonSourceGrantFile(write("{ kein json"), new ObjectMapper());
        assertFalse(broken.grantFor("Mira").allows(MONSTER_MANUAL));
        assertTrue(broken.grantFor("Mira").allows(null));
    }

    @Test
    void aChangedFileIsReadAgain() throws IOException {
        final Path file = write("{ \"users\": {} }");
        final JsonSourceGrantFile grants = new JsonSourceGrantFile(file, new ObjectMapper());
        assertFalse(grants.grantFor("Mira").allows(MONSTER_MANUAL));

        Files.writeString(file, "{ \"users\": { \"Mira\": [\"Monster Manual\"] } }");
        // The file system may keep the same second; a later time makes the change visible for sure.
        Files.setLastModifiedTime(file, FileTime.from(Instant.now().plusSeconds(10)));

        assertTrue(grants.grantFor("Mira").allows(MONSTER_MANUAL));
    }

    private Path write(String content) throws IOException {
        return Files.writeString(folder.resolve("source-access.json"), content);
    }
}
