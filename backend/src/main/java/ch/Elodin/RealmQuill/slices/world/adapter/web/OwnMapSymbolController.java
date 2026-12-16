package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.world.entity.OwnMapSymbol;
import ch.Elodin.RealmQuill.slices.world.usecase.OwnMapSymbolInteractor;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;

/** Own symbols of the map markers of the current user. */
@RestController
@RequestMapping("/api/own-map-symbols")
public class OwnMapSymbolController {

    // A symbol is small; a large file would only slow down every map.
    private static final long MAX_SYMBOL_BYTES = 1024L * 1024;

    private final OwnMapSymbolInteractor symbols;

    public OwnMapSymbolController(OwnMapSymbolInteractor symbols) {
        this.symbols = symbols;
    }

    /** flag: the value of a marker that uses the symbol. */
    public record SymbolDTO(long id, String symbolKey, String flag, String name) {

        static SymbolDTO of(OwnMapSymbol symbol) {
            return new SymbolDTO(symbol.getId(), symbol.getSymbolKey(), symbol.flag(), symbol.getName());
        }
    }

    public record NameRequest(String name) {
    }

    @GetMapping
    public List<SymbolDTO> list() {
        return symbols.list().stream().map(SymbolDTO::of).toList();
    }

    /** PNG or WebP, max. 1 MB. */
    @PostMapping
    public SymbolDTO upload(@RequestParam("file") MultipartFile file, @RequestParam String name) {
        if (file.isEmpty() || file.getSize() > MAX_SYMBOL_BYTES) {
            throw new IllegalArgumentException("Symbol fehlt oder ist groesser als 1 MB.");
        }
        try {
            return SymbolDTO.of(symbols.upload(name, file.getBytes()));
        } catch (IOException e) {
            throw new UncheckedIOException("Upload konnte nicht gelesen werden", e);
        }
    }

    @PutMapping("/{id}/name")
    public SymbolDTO rename(@PathVariable long id, @RequestBody NameRequest request) {
        return SymbolDTO.of(symbols.rename(id, request.name()));
    }

    @GetMapping("/content")
    public ResponseEntity<byte[]> content(@RequestParam String key) {
        final StoredImage image = symbols.content(key);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.type().mediaType()))
                .cacheControl(CacheControl.noCache()).body(image.content());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        symbols.delete(id);
        return ResponseEntity.noContent().build();
    }
}
