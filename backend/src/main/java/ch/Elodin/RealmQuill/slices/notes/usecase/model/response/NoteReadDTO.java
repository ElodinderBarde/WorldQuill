package ch.Elodin.RealmQuill.slices.notes.usecase.model.response;

import java.time.Instant;
import java.util.List;

public record NoteReadDTO(
        Long id,
        String title,
        String content,
        Long folderId,
        Long categoryId,
        List<Long> linkIds,
        Instant createdAt,
        Instant updatedAt,
        // Optimistic locking: the client sends it back as If-Match with its next change.
        Long version
) {}
