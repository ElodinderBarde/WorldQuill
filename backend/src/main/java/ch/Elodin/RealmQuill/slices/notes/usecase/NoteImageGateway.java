package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteImage;

import java.util.Optional;

/** Note images of the current user (the tenant restricts every query). */
public interface NoteImageGateway extends EntityGateway<NoteImage, Long> {

    Optional<NoteImage> findByFileName(String fileName);
}
