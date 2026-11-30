package ch.Elodin.RealmQuill.slices.chat.usecase.model;

import java.time.Instant;

public record ChatSessionDTO(long id, String name, String joinCode, boolean closed, int participantCount, Instant createdAt) {
}
