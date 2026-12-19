package ch.Elodin.RealmQuill.slices.foundry.usecase;

public class FoundryOfflineException extends RuntimeException {

    public FoundryOfflineException() {
        super("Foundry ist nicht verbunden. Foundry öffnen und als Spielleiter anmelden.");
    }
}
