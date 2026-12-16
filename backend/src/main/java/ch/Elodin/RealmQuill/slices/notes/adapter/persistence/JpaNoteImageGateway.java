package ch.Elodin.RealmQuill.slices.notes.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteImage;
import ch.Elodin.RealmQuill.slices.notes.framework.persistence.NoteImageRepository;
import ch.Elodin.RealmQuill.slices.notes.usecase.NoteImageGateway;

import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class JpaNoteImageGateway extends JpaEntityGateway<NoteImage, Long> implements NoteImageGateway {

    private final NoteImageRepository repository;

    public JpaNoteImageGateway(NoteImageRepository repository) {
        super(repository, NoteImage.class);
        this.repository = repository;
    }

    @Override
    public Optional<NoteImage> findByFileName(String fileName) {
        return repository.findByFileName(fileName);
    }
}
