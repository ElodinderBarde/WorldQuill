package ch.Elodin.RealmQuill.slices.map.usecase;

import java.util.Arrays;
import java.util.Optional;

/** Preview pictures of maps (PNG) in the map file storage. Null keys are allowed and do nothing. */
public class MapPreviewStore {

    static final int MAX_PREVIEW_BYTES = 1_048_576;
    private static final String EXTENSION = "png";
    private static final byte[] PNG_SIGNATURE = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};

    private final MapFileStorage storage;

    public MapPreviewStore(MapFileStorage storage) {
        this.storage = storage;
    }

    public String store(byte[] png) {
        if (png == null || png.length > MAX_PREVIEW_BYTES || png.length < PNG_SIGNATURE.length
                || !Arrays.equals(png, 0, PNG_SIGNATURE.length, PNG_SIGNATURE, 0, PNG_SIGNATURE.length)) {
            throw new IllegalArgumentException("Die Vorschau muss ein PNG bis 1 MB sein.");
        }
        return storage.store(png, EXTENSION);
    }

    public Optional<byte[]> load(String key) {
        return key == null ? Optional.empty() : storage.load(key);
    }

    /** A copy with its own key, so that deleting one map keeps the picture of the other. */
    public String copy(String key) {
        return load(key).map(content -> storage.store(content, EXTENSION)).orElse(null);
    }

    public void delete(String key) {
        if (key != null) {
            storage.delete(key);
        }
    }
}
