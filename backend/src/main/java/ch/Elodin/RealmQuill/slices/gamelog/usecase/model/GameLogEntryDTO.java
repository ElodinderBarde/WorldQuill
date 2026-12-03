package ch.Elodin.RealmQuill.slices.gamelog.usecase.model;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;

import java.time.Instant;

public record GameLogEntryDTO(Long id, Integer campaignId, Instant createdAt, GameLogKind kind, String text) {
}
