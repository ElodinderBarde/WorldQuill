package ch.Elodin.RealmQuill.slices.gallery.usecase.model;

import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;

import java.time.Instant;

/** Image without content; the content comes from GET /api/gallery-images/{id}/content. */
public record GalleryImageDTO(long id, String subject, int subjectId, String caption, Instant createdAt) {

    public static GalleryImageDTO of(GalleryImage image) {
        return new GalleryImageDTO(image.getId(), image.getSubject().name(), image.getSubjectId(), image.getCaption(),
                image.getCreatedAt());
    }
}
