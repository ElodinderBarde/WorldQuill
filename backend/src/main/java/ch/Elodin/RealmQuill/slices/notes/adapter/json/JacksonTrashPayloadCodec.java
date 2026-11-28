package ch.Elodin.RealmQuill.slices.notes.adapter.json;

import ch.Elodin.RealmQuill.slices.notes.usecase.TrashPayloadCodec;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

/** JSON form of the recycle bin snapshots. */
@Component
public class JacksonTrashPayloadCodec implements TrashPayloadCodec {

    private final ObjectMapper objectMapper;

    public JacksonTrashPayloadCodec(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public String write(Object snapshot) {
        try {
            return objectMapper.writeValueAsString(snapshot);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Papierkorb-Eintrag nicht lesbar", e);
        }
    }

    @Override
    public <T> T read(String payload, Class<T> type) {
        try {
            return objectMapper.readValue(payload, type);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Papierkorb-Eintrag nicht lesbar", e);
        }
    }
}
