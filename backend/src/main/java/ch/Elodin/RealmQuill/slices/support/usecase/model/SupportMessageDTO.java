package ch.Elodin.RealmQuill.slices.support.usecase.model;

import java.time.Instant;

/** authorName: null after the author was deleted. read: the other side has opened the conversation since. */
public record SupportMessageDTO(Long id, String text, boolean fromAdmin, String authorName, Instant createdAt, boolean read) {
}
