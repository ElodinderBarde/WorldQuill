package ch.Elodin.RealmQuill.slices.foundry.usecase.model;

import java.time.Instant;

/** File for the module (picture of a map), kept a short time in memory until the module has loaded it. */
public record StagedFile(long ownerId, String fileName, String contentType, byte[] bytes, Instant expiresAt) {
}
