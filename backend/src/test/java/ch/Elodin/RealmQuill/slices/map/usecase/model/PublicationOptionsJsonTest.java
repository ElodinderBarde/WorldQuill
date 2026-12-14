package ch.Elodin.RealmQuill.slices.map.usecase.model;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** The options travel as JSON (body of publish, payload of the job); older payloads have no population. */
class PublicationOptionsJsonTest {

    private final ObjectMapper json = new ObjectMapper();

    @Test
    void anOlderPayloadWithoutPopulationStillReads() throws Exception {
        final PublicationOptions options = json.readValue("{\"markers\":true,\"shops\":true,\"npcs\":true}", PublicationOptions.class);

        assertThat(options).isEqualTo(new PublicationOptions(true, true, true, null));
        assertThat(options.inhabitants()).isFalse();
    }

    @Test
    void thePopulationSurvivesTheRoundTrip() throws Exception {
        final PublicationOptions options = new PublicationOptions(true, false, true, 120);

        assertThat(json.readValue(json.writeValueAsString(options), PublicationOptions.class)).isEqualTo(options);
        assertThat(json.readValue("{\"version\":3,\"markers\":true,\"shops\":false,\"npcs\":true,\"population\":80}",
                PublishRequest.class).options().population()).isEqualTo(80);
    }
}
