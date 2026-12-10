package ch.Elodin.RealmQuill.slices.map.usecase;

import java.util.Arrays;
import java.util.Optional;

/** Layer pictures of live maps (WebP, PNG or JPEG) in the map file storage. Null keys are allowed and do nothing. */
public class MapRenderStore {

    static final int MAX_RENDER_BYTES = 12 * 1_048_576;
    private static final byte[] PNG_SIGNATURE = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};
    private static final byte[] JPEG_SIGNATURE = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
    private static final byte[] RIFF = {'R', 'I', 'F', 'F'};
    private static final byte[] WEBP = {'W', 'E', 'B', 'P'};
    private static final int WEBP_TAG_OFFSET = 8;
    private static final String INVALID = "Das Kartenbild muss ein WebP, PNG oder JPEG bis 12 MB sein.";

    private final MapFileStorage storage;

    public MapRenderStore(MapFileStorage storage) {
        this.storage = storage;
    }

    public String store(byte[] picture) {
        if (picture == null || picture.length > MAX_RENDER_BYTES) {
            throw new IllegalArgumentException(INVALID);
        }
        if (isWebp(picture)) {
            return storage.store(picture, "webp");
        }
        if (startsWith(picture, JPEG_SIGNATURE)) {
            return storage.store(picture, "jpg");
        }
        if (startsWith(picture, PNG_SIGNATURE)) {
            return storage.store(picture, "png");
        }
        throw new IllegalArgumentException(INVALID);
    }

    public Optional<byte[]> load(String key) {
        return key == null ? Optional.empty() : storage.load(key);
    }

    public void delete(String key) {
        if (key != null) {
            storage.delete(key);
        }
    }

    /** Content type for the HTTP answer, from the file key. */
    public static String contentType(String key) {
        if (key != null && key.endsWith(".png")) {
            return "image/png";
        }
        return key != null && key.endsWith(".webp") ? "image/webp" : "image/jpeg";
    }

    private static boolean isWebp(byte[] content) {
        return startsWith(content, RIFF) && content.length >= WEBP_TAG_OFFSET + WEBP.length
                && Arrays.equals(content, WEBP_TAG_OFFSET, WEBP_TAG_OFFSET + WEBP.length, WEBP, 0, WEBP.length);
    }

    private static boolean startsWith(byte[] content, byte[] signature) {
        return content.length >= signature.length && Arrays.equals(content, 0, signature.length, signature, 0, signature.length);
    }
}
