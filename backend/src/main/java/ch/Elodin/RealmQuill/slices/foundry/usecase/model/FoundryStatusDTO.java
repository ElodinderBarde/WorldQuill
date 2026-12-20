package ch.Elodin.RealmQuill.slices.foundry.usecase.model;

import java.time.Instant;

/** linked: a coupling exists; online: the module is connected now. */
public record FoundryStatusDTO(boolean linked, boolean online, String world, Instant linkedAt,
                               String foundryVersion, String moduleVersion, String user,
                               String foundryUrl) {
}
