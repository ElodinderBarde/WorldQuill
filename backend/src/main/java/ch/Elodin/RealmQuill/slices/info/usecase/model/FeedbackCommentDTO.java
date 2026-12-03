package ch.Elodin.RealmQuill.slices.info.usecase.model;

import java.time.Instant;

public record FeedbackCommentDTO(long id, String text, String authorName, Instant createdAt) {
}
