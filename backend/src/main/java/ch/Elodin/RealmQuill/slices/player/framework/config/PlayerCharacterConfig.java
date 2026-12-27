package ch.Elodin.RealmQuill.slices.player.framework.config;

import ch.Elodin.RealmQuill.slices.item.usecase.ItemGateway;
import ch.Elodin.RealmQuill.slices.player.adapter.rules.OfficialImportedActionTranslator;
import ch.Elodin.RealmQuill.slices.player.usecase.ImportedActionTranslator;
import ch.Elodin.RealmQuill.slices.rules.usecase.RuleAbilitySearch;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.player.usecase.InventoryInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.InventoryItemGateway;
import ch.Elodin.RealmQuill.slices.player.usecase.PartyGateway;
import ch.Elodin.RealmQuill.slices.player.usecase.PartyInteractor;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.player.adapter.sheet.DndBeyondJsonParser;
import ch.Elodin.RealmQuill.slices.player.adapter.sheet.PdfSheetFieldParser;
import ch.Elodin.RealmQuill.slices.player.framework.sheet.DndBeyondHttpCharacterSource;
import ch.Elodin.RealmQuill.slices.player.framework.sheet.PdfBoxCharacterSheetReader;
import ch.Elodin.RealmQuill.slices.player.usecase.CharacterNameAliases;
import ch.Elodin.RealmQuill.slices.player.usecase.CharacterSheetPdfReader;
import ch.Elodin.RealmQuill.slices.player.usecase.DndBeyondCharacterSource;
import ch.Elodin.RealmQuill.slices.player.usecase.LookupNameResolver;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterGateway;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterImportInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterInteractor;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterSheetInteractor;
import com.fasterxml.jackson.databind.ObjectMapper;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.io.UncheckedIOException;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.Properties;
import java.util.stream.Collectors;

/** Wiring of the player slice. The use case classes stay free of Spring annotations except @Transactional. */
@Configuration
public class PlayerCharacterConfig {

    private static final String ALIAS_FILE = "character-name-aliases.properties";
    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(10);

    @Bean
    public CharacterNameAliases characterNameAliases() {
        final Properties properties = new Properties();
        try (Reader reader = new InputStreamReader(new ClassPathResource(ALIAS_FILE).getInputStream(), StandardCharsets.UTF_8)) {
            properties.load(reader);
        } catch (IOException e) {
            throw new UncheckedIOException("Alias-Datei fehlt: " + ALIAS_FILE, e);
        }
        final Map<String, String> germanNames = properties.stringPropertyNames().stream()
                .collect(Collectors.toMap(key -> key, properties::getProperty));
        return new CharacterNameAliases(germanNames);
    }

    @Bean
    public CharacterSheetPdfReader characterSheetPdfReader() {
        return new PdfBoxCharacterSheetReader(new PdfSheetFieldParser());
    }

    @Bean
    public DndBeyondCharacterSource dndBeyondCharacterSource(ObjectMapper objectMapper) {
        final HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(CONNECT_TIMEOUT)
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();
        return new DndBeyondHttpCharacterSource(httpClient, objectMapper, new DndBeyondJsonParser());
    }

    @Bean
    public LookupNameResolver lookupNameResolver(EntityGatewayCatalog catalog, CharacterNameAliases aliases) {
        return new LookupNameResolver(catalog, aliases);
    }

    @Bean
    public ImportedActionTranslator importedActionTranslator(RuleAbilitySearch ruleAbilitySearch, ItemGateway itemGateway) {
        return new OfficialImportedActionTranslator(ruleAbilitySearch, itemGateway);
    }

    @Bean
    public PlayerCharacterImportInteractor playerCharacterImportInteractor(
            PlayerCharacterGateway gateway, CharacterSheetPdfReader pdfReader, DndBeyondCharacterSource dndBeyondSource,
            LookupNameResolver nameResolver, ImportedActionTranslator actionTranslator) {
        return new PlayerCharacterImportInteractor(gateway, pdfReader, dndBeyondSource, nameResolver, actionTranslator,
                Clock.systemUTC());
    }

    @Bean
    public PlayerCharacterSheetInteractor playerCharacterSheetInteractor(PlayerCharacterGateway gateway,
                                                                         LookupNameResolver nameResolver) {
        return new PlayerCharacterSheetInteractor(gateway, nameResolver, Clock.systemUTC());
    }

    @Bean
    public PlayerCharacterInteractor playerCharacterInteractor(PlayerCharacterGateway gateway, EntityNoteUpdater noteUpdater) {
        return new PlayerCharacterInteractor(gateway, noteUpdater);
    }

    @Bean
    public PartyInteractor partyInteractor(PartyGateway partyGateway, PlayerCharacterGateway characterGateway,
                                           PlayerCharacterImportInteractor importInteractor, EntityNoteUpdater noteUpdater) {
        return new PartyInteractor(partyGateway, characterGateway, importInteractor, Clock.systemUTC(), noteUpdater);
    }

    @Bean
    public InventoryInteractor inventoryInteractor(InventoryItemGateway inventoryGateway,
                                                   PlayerCharacterGateway characterGateway, PartyGateway partyGateway,
                                                   EntityGatewayCatalog catalog, GameLog gameLog) {
        return new InventoryInteractor(inventoryGateway, characterGateway, partyGateway, catalog, gameLog);
    }
}
