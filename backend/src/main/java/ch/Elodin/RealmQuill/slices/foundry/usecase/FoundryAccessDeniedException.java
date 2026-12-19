package ch.Elodin.RealmQuill.slices.foundry.usecase;

public class FoundryAccessDeniedException extends RuntimeException {

    public FoundryAccessDeniedException() {
        super("Kopplung mit RealmQuill ungültig. Bitte in Foundry neu koppeln.");
    }
}
