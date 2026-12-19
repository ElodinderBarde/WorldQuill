package ch.Elodin.RealmQuill.slices.foundry.usecase;

/** Foundry has executed a command and reports an error (text of Foundry). */
public class FoundryCommandException extends RuntimeException {

    public FoundryCommandException(String message) {
        super(message == null || message.isBlank() ? "Foundry meldet einen Fehler." : message);
    }
}
