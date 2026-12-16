package ch.Elodin.RealmQuill.slices.notes.usecase.model.response;

import ch.Elodin.RealmQuill.slices.notes.entity.NoteImage;

import java.time.Instant;

/** A note image; embed it with ![[fileName]]. */
public record NoteImageDTO(long id, String fileName, Instant createdAt) {

    public static NoteImageDTO of(NoteImage image) {
        return new NoteImageDTO(image.getId(), image.getFileName(), image.getCreatedAt());
    }
}
