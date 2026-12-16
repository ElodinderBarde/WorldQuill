package ch.Elodin.RealmQuill.slices.shop.framework.config;

import ch.Elodin.RealmQuill.slices.shop.entity.StockPreset;
import ch.Elodin.RealmQuill.slices.shop.usecase.StockPresetCatalog;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

/** Stock presets from the resource shop/stock-presets.json, read once at the start. */
@Component
public class JsonStockPresetCatalog implements StockPresetCatalog {

    static final String RESOURCE = "shop/stock-presets.json";

    private record PresetFile(List<StockPreset> presets) {
    }

    private final List<StockPreset> presets;

    public JsonStockPresetCatalog() {
        final ObjectMapper mapper = new ObjectMapper().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
        try (InputStream in = new ClassPathResource(RESOURCE).getInputStream()) {
            presets = List.copyOf(mapper.readValue(in, PresetFile.class).presets());
        } catch (IOException e) {
            throw new UncheckedIOException("Sortiment-Vorlagen fehlen: " + RESOURCE, e);
        }
    }

    @Override
    public List<StockPreset> presets() {
        return presets;
    }
}
