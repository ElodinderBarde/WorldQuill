package ch.Elodin.RealmQuill.slices.foundry.usecase.model;

import java.time.Instant;

/** Code for the coupling, to type in Foundry; valid until expiresAt. */
public record FoundryPairingDTO(String code, Instant expiresAt) {
}
