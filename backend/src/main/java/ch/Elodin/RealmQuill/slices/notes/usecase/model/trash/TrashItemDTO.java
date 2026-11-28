package ch.Elodin.RealmQuill.slices.notes.usecase.model.trash;

import ch.Elodin.RealmQuill.slices.notes.entity.TrashItemType;

import java.time.Instant;

/** Entry of the recycle bin; expiresAt = time of the final deletion. */
public record TrashItemDTO(Long id, TrashItemType itemType, String title, int noteCount,
                           Instant deletedAt, Instant expiresAt) {
}
