package ch.Elodin.RealmQuill.slices.foundry.usecase.model;

import java.util.Map;

/** Command for the module; requestId pairs it with the answer. */
public record FoundryCommand(String requestId, String command, Map<String, Object> args) {
}
