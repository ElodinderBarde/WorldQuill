package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;

/**
 * Checks that the entity of an image exists and is visible to the current user (own shop, own clan,
 * a monster of a granted source book). Throws NotFoundException otherwise.
 */
public interface ImageSubjectCheck {

    void requireVisible(ImageSubject subject, int subjectId);
}
