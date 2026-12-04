package ch.Elodin.RealmQuill.core.framework.official;

import ch.Elodin.RealmQuill.core.usecase.official.OfficialEntry;
import ch.Elodin.RealmQuill.core.usecase.official.OfficialRulesSource;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;

/** Reads resources/srd/&lt;file&gt;: {"attribution": ..., "entries": [{"key": ..., ...}]}. */
@Component
public class ClasspathOfficialRulesSource implements OfficialRulesSource {

    private static final String FOLDER = "srd/";
    private static final String ENTRIES = "entries";
    private static final String KEY = "key";
    private static final String HASH_ALGORITHM = "SHA-256";

    // Own mapper: the entries may carry fields that a record does not use (for example the page in English).
    private final ObjectMapper mapper = new ObjectMapper().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    @Override
    public <T> List<OfficialEntry<T>> load(String fileName, Class<T> type) {
        final JsonNode entries = read(fileName).path(ENTRIES);
        final List<OfficialEntry<T>> result = new ArrayList<>(entries.size());
        for (final JsonNode entry : entries) {
            result.add(new OfficialEntry<>(entry.path(KEY).asText(), hash(entry.toString()), convert(entry, type, fileName)));
        }
        return result;
    }

    private JsonNode read(String fileName) {
        try (InputStream input = new ClassPathResource(FOLDER + fileName).getInputStream()) {
            return mapper.readTree(input);
        } catch (IOException e) {
            throw new IllegalStateException("Offizielle Grundregeln: Datei " + FOLDER + fileName + " fehlt oder ist defekt", e);
        }
    }

    private <T> T convert(JsonNode entry, Class<T> type, String fileName) {
        try {
            return mapper.treeToValue(entry, type);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Offizielle Grundregeln: Eintrag " + entry.path(KEY).asText() + " in " + fileName
                    + " passt nicht zu " + type.getSimpleName(), e);
        }
    }

    private static String hash(String text) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance(HASH_ALGORITHM).digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Jede Java-Laufzeit muss " + HASH_ALGORITHM + " anbieten", e);
        }
    }
}
