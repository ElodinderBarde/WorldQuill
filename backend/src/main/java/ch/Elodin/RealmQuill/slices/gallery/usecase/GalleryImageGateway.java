package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;

import java.util.List;

public interface GalleryImageGateway extends EntityGateway<GalleryImage, Long> {

    /** In the order of the entity (sortOrder). */
    List<GalleryImage> findBySubject(ImageSubject subject, int subjectId);

    /** All images of one kind of subject, for example every uploaded map; per entity in its order. */
    List<GalleryImage> findBySubject(ImageSubject subject);
}
