package ch.Elodin.RealmQuill.slices.foundry.usecase;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

/**
 * Tokens of the module and coupling codes; same rules as ChatTokens (32 random bytes, only the SHA-256 hash is
 * stored, codes without letters that look alike). A copy instead of an import: slices do not use each other.
 */
public class FoundryTokens {

    private static final int TOKEN_BYTES = 32;
    private static final int REQUEST_ID_BYTES = 12;
    private static final String CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    static final int CODE_LENGTH = 8;

    private final SecureRandom random;

    public FoundryTokens(SecureRandom random) {
        this.random = random;
    }

    public String newToken() {
        return randomText(TOKEN_BYTES);
    }

    public String newRequestId() {
        return randomText(REQUEST_ID_BYTES);
    }

    public String newCode() {
        final StringBuilder code = new StringBuilder(CODE_LENGTH);
        for (int index = 0; index < CODE_LENGTH; ++index) {
            code.append(CODE_ALPHABET.charAt(random.nextInt(CODE_ALPHABET.length())));
        }
        return code.toString();
    }

    public static String normalizeCode(String code) {
        return code == null ? "" : code.replaceAll("[^A-Za-z0-9]", "").toUpperCase(Locale.ROOT);
    }

    public static String hash(String token) {
        try {
            final byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 fehlt", e);
        }
    }

    private String randomText(int byteCount) {
        final byte[] bytes = new byte[byteCount];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
