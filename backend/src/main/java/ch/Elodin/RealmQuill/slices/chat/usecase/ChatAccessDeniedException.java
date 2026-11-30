package ch.Elodin.RealmQuill.slices.chat.usecase;

/** Unknown or invalid token, closed room, or an action only for the DM (answer 403). */
public class ChatAccessDeniedException extends RuntimeException {

    public ChatAccessDeniedException(String message) {
        super(message);
    }
}
