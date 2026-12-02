package ch.Elodin.RealmQuill.slices.info.usecase.model;

import java.time.Instant;

/** mayDelete: the current user wrote the entry or is a moderator. */
public record FeedbackEntryDTO(long id, String kind, String text, String authorName, Instant createdAt, boolean mayDelete) {
}
