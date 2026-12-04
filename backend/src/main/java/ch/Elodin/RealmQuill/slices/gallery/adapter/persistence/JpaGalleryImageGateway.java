package ch.Elodin.RealmQuill.slices.gallery.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import ch.Elodin.RealmQuill.slices.gallery.framework.persistence.GalleryImageRepository;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryImageGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaGalleryImageGateway extends JpaEntityGateway<GalleryImage, Long> implements GalleryImageGateway {

    private final GalleryImageRepository repository;

    public JpaGalleryImageGateway(GalleryImageRepository repository) {
        super(repository, GalleryImage.class);
        this.repository = repository;
    }

    @Override
    public List<GalleryImage> findBySubject(ImageSubject subject, int subjectId) {
        return repository.findBySubjectAndSubjectIdOrderBySortOrderAscIdAsc(subject, subjectId);
    }

    @Override
    public List<GalleryImage> findBySubject(ImageSubject subject) {
        return repository.findBySubjectOrderBySubjectIdAscSortOrderAscIdAsc(subject);
    }
}
