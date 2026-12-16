package ch.Elodin.RealmQuill.slices.notes.framework.persistence;

import ch.Elodin.RealmQuill.slices.notes.entity.NoteImage;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface NoteImageRepository extends JpaRepository<NoteImage, Long> {

    Optional<NoteImage> findByFileName(String fileName);
}
