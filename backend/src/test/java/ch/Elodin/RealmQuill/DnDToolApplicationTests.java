package ch.Elodin.RealmQuill;

import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

// Starts the full context against the configured database. Excluded from the normal test run (see pom.xml).
@Tag("integration")
@SpringBootTest
class DnDToolApplicationTests {

    @Test
    void contextLoads() {
    }
}
