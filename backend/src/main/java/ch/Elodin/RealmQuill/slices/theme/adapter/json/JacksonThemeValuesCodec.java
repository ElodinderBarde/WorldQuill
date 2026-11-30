package ch.Elodin.RealmQuill.slices.theme.adapter.json;

import ch.Elodin.RealmQuill.slices.theme.usecase.ThemeValuesCodec;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class JacksonThemeValuesCodec implements ThemeValuesCodec {

    private static final TypeReference<Map<String, String>> VALUES = new TypeReference<>() { };

    private final ObjectMapper objectMapper;

    public JacksonThemeValuesCodec(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public String write(Map<String, String> values) {
        try {
            return objectMapper.writeValueAsString(values);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Theme nicht lesbar", e);
        }
    }

    @Override
    public Map<String, String> read(String text) {
        try {
            return objectMapper.readValue(text, VALUES);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Gespeichertes Theme nicht lesbar", e);
        }
    }
}
