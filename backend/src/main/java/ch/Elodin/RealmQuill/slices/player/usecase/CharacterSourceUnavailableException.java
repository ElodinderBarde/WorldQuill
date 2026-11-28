package ch.Elodin.RealmQuill.slices.player.usecase;

/** The external character source does not answer, or the character is not public. The web layer answers 502. */
public class CharacterSourceUnavailableException extends RuntimeException {

    public CharacterSourceUnavailableException(String message) {
        super(message);
    }

    public CharacterSourceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
