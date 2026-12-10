package ch.Elodin.RealmQuill.slices.mapasset.entity;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Optional;

/** File formats of the asset library. The format comes from the content, never from the file name. */
public enum AssetFileType {
    PNG("image/png", "png"),
    WEBP("image/webp", "webp"),
    SVG("image/svg+xml", "svg");

    private static final byte[] PNG_SIGNATURE = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};
    private static final byte[] RIFF_SIGNATURE = {'R', 'I', 'F', 'F'};
    private static final byte[] WEBP_SIGNATURE = {'W', 'E', 'B', 'P'};
    private static final int WEBP_SIGNATURE_OFFSET = 8;
    // An SVG has its root element near the start, after an XML declaration and comments.
    private static final int SVG_PROBE_LENGTH = 4096;
    private static final String SVG_ROOT = "<svg";

    private final String mediaType;
    private final String fileExtension;

    AssetFileType(String mediaType, String fileExtension) {
        this.mediaType = mediaType;
        this.fileExtension = fileExtension;
    }

    public String mediaType() {
        return mediaType;
    }

    public String fileExtension() {
        return fileExtension;
    }

    /** Format from the first bytes. SVG is only a first guess here; the sanitizer parses the whole file. */
    public static Optional<AssetFileType> ofContent(byte[] content) {
        if (content == null) {
            return Optional.empty();
        }
        if (startsWith(content, 0, PNG_SIGNATURE)) {
            return Optional.of(PNG);
        }
        if (startsWith(content, 0, RIFF_SIGNATURE) && startsWith(content, WEBP_SIGNATURE_OFFSET, WEBP_SIGNATURE)) {
            return Optional.of(WEBP);
        }
        final String start = new String(content, 0, Math.min(content.length, SVG_PROBE_LENGTH), StandardCharsets.UTF_8);
        return start.contains(SVG_ROOT) ? Optional.of(SVG) : Optional.empty();
    }

    private static boolean startsWith(byte[] content, int offset, byte[] signature) {
        return content.length >= offset + signature.length
                && Arrays.equals(content, offset, offset + signature.length, signature, 0, signature.length);
    }
}
