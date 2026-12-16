package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.world.entity.OwnMapSymbol;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Clock;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import java.util.Set;
import java.util.function.Supplier;

/**
 * Own symbols of the map markers: upload (PNG or WebP), rename, delete. Only the owner sees them in his symbol
 * choice. A marker with a deleted symbol shows a plain pin.
 */
@Service
public class OwnMapSymbolInteractor {

    static final int MAX_SYMBOLS = 200;
    private static final int KEY_BYTES = 6;
    private static final Set<ImageType> ALLOWED = Set.of(ImageType.PNG, ImageType.WEBP);

    private final OwnMapSymbolGateway symbols;
    private final ImageStorage storage;
    private final Clock clock;
    private final Supplier<String> newKey;

    @Autowired
    public OwnMapSymbolInteractor(OwnMapSymbolGateway symbols, ImageStorage storage, Clock clock) {
        this(symbols, storage, clock, OwnMapSymbolInteractor::randomKey);
    }

    OwnMapSymbolInteractor(OwnMapSymbolGateway symbols, ImageStorage storage, Clock clock, Supplier<String> newKey) {
        this.symbols = symbols;
        this.storage = storage;
        this.clock = clock;
        this.newKey = newKey;
    }

    @Transactional(readOnly = true)
    public List<OwnMapSymbol> list() {
        return symbols.findAll().stream().sorted(Comparator.comparing(OwnMapSymbol::getName, String.CASE_INSENSITIVE_ORDER)).toList();
    }

    @Transactional
    public OwnMapSymbol upload(String name, byte[] content) {
        final String validName = OwnMapSymbol.validName(name);
        final ImageType type = ImageType.ofContent(content).filter(ALLOWED::contains)
                .orElseThrow(() -> new IllegalArgumentException("Nur PNG oder WebP (SVG wandelt der Browser in PNG um)."));
        if (symbols.findAll().size() >= MAX_SYMBOLS) {
            throw new IllegalArgumentException("Höchstens " + MAX_SYMBOLS + " eigene Symbole.");
        }
        String key = newKey.get();
        while (symbols.findBySymbolKey(key).isPresent()) {
            key = newKey.get();
        }
        return symbols.save(new OwnMapSymbol(key, validName, storage.store(new StoredImage(content, type)), clock.instant()));
    }

    @Transactional
    public OwnMapSymbol rename(long id, String name) {
        final OwnMapSymbol symbol = symbols.getById(id);
        symbol.rename(name);
        return symbols.save(symbol);
    }

    @Transactional(readOnly = true)
    public StoredImage content(String symbolKey) {
        final OwnMapSymbol symbol = symbols.findBySymbolKey(symbolKey)
                .orElseThrow(() -> new NotFoundException("Kartensymbol", symbolKey));
        return storage.load(symbol.getImageKey()).orElseThrow(() -> new NotFoundException("Bilddatei", symbolKey));
    }

    @Transactional
    public void delete(long id) {
        symbols.findById(id).ifPresent(symbol -> {
            symbols.delete(symbol);
            storage.delete(symbol.getImageKey());
        });
    }

    private static String randomKey() {
        final byte[] bytes = new byte[KEY_BYTES];
        new SecureRandom().nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }
}
