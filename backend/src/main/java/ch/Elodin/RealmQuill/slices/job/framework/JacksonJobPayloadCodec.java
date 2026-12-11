package ch.Elodin.RealmQuill.slices.job.framework;

import ch.Elodin.RealmQuill.slices.job.usecase.JobPayloadCodec;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

/** JSON of payload and result. Unknown fields are ignored: a job from an older version still runs. */
public class JacksonJobPayloadCodec implements JobPayloadCodec {

    private final ObjectMapper mapper = new ObjectMapper()
            .registerModule(new JavaTimeModule())
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    @Override
    public String write(Object value) {
        try {
            return mapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Auftrag nicht als JSON speicherbar", e);
        }
    }

    @Override
    public <T> T read(String json, Class<T> type) {
        if (json == null) {
            return null;
        }
        try {
            return mapper.readValue(json, type);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Auftrag nicht lesbar", e);
        }
    }
}
