package ch.Elodin.RealmQuill.slices.player.framework.sheet;

import ch.Elodin.RealmQuill.slices.player.adapter.sheet.DndBeyondJsonParser;
import ch.Elodin.RealmQuill.slices.player.entity.DndBeyondLink;
import ch.Elodin.RealmQuill.slices.player.usecase.CharacterSourceUnavailableException;
import ch.Elodin.RealmQuill.slices.player.usecase.DndBeyondCharacterSource;
import ch.Elodin.RealmQuill.slices.player.usecase.model.ImportedCharacter;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * Loads a public character from the character service of D&D Beyond (the JSON behind the character page).
 * Only public characters are readable; a private one answers with an error.
 * The address contains only the numeric id from DndBeyondLink, so user input cannot change the host.
 */
public class DndBeyondHttpCharacterSource implements DndBeyondCharacterSource {

    private static final String CHARACTER_SERVICE = "https://character-service.dndbeyond.com/character/v5/character/";
    private static final Duration TIMEOUT = Duration.ofSeconds(15);
    private static final int HTTP_OK = 200;
    private static final String USER_AGENT = "RealmQuill-Character-Import";

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final DndBeyondJsonParser parser;

    public DndBeyondHttpCharacterSource(HttpClient httpClient, ObjectMapper objectMapper, DndBeyondJsonParser parser) {
        this.httpClient = httpClient;
        this.objectMapper = objectMapper;
        this.parser = parser;
    }

    @Override
    public ImportedCharacter load(DndBeyondLink link) {
        final HttpRequest request = HttpRequest.newBuilder(URI.create(CHARACTER_SERVICE + link.characterId()))
                .timeout(TIMEOUT)
                .header("Accept", "application/json")
                .header("User-Agent", USER_AGENT)
                .GET()
                .build();
        try {
            final HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            final JsonNode body = response.statusCode() == HTTP_OK ? objectMapper.readTree(response.body()) : null;
            if (body == null || !body.path("success").asBoolean() || !body.path("data").isObject()) {
                throw new CharacterSourceUnavailableException(
                        "D&D Beyond liefert den Charakter nicht (HTTP " + response.statusCode() + "). Ist der Charakter oeffentlich?");
            }
            return parser.parse(body.path("data"));
        } catch (IOException e) {
            throw new CharacterSourceUnavailableException("D&D Beyond ist nicht erreichbar.", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new CharacterSourceUnavailableException("Der Abruf bei D&D Beyond wurde unterbrochen.", e);
        }
    }
}
