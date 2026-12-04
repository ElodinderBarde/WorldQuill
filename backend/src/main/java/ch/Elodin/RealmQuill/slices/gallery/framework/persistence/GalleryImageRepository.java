package ch.Elodin.RealmQuill.slices.gallery.framework.persistence;

import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GalleryImageRepository extends JpaRepository<GalleryImage, Long> {

    List<GalleryImage> findBySubjectAndSubjectIdOrderBySortOrderAscIdAsc(ImageSubject subject, int subjectId);

    List<GalleryImage> findBySubjectOrderBySubjectIdAscSortOrderAscIdAsc(ImageSubject subject);
}
