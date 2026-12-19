package ch.Elodin.RealmQuill.slices.notes.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteImage;
import ch.Elodin.RealmQuill.slices.notes.entity.NoteImageName;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.Comparator;
import java.util.List;

/**
 * Images of the Markdown texts. The upload keeps the name of the file (a taken name gets a number); a text embeds
 * the image with ![[name]]. The clean-up deletes images that no text of the user embeds any more.
 */
public class NoteImageInteractor {

    private final NoteImageGateway images;
    private final ImageStorage storage;
    private final NoteImageReferences references;
    private final CurrentUserGateway currentUser;
    private final Clock clock;

    public NoteImageInteractor(NoteImageGateway images, ImageStorage storage, NoteImageReferences references,
                               CurrentUserGateway currentUser, Clock clock) {
        this.images = images;
        this.storage = storage;
        this.references = references;
        this.currentUser = currentUser;
        this.clock = clock;
    }

    /** Newest first. */
    @Transactional(readOnly = true)
    public List<NoteImage> list() {
        return images.findAll().stream().sorted(Comparator.comparing(NoteImage::getCreatedAt).reversed()).toList();
    }

    /** content: the bytes of the file; the format comes from the content, not from the name. */
    @Transactional
    public NoteImage upload(String uploadedName, byte[] content) {
        final ImageType type = ImageType.ofContent(content)
                .orElseThrow(() -> new IllegalArgumentException("Nur PNG, JPEG, WebP oder GIF."));
        final String fileName = NoteImageName.of(uploadedName, type.fileExtension(),
                name -> images.findByFileName(name).isPresent());
        return images.save(new NoteImage(fileName, storage.store(new StoredImage(content, type)), clock.instant()));
    }

    @Transactional(readOnly = true)
    public StoredImage content(String fileName) {
        final NoteImage image = images.findByFileName(fileName).orElseThrow(() -> new NotFoundException("Bild", fileName));
        return storage.load(image.getImageKey()).orElseThrow(() -> new NotFoundException("Bilddatei", fileName));
    }

    @Transactional
    public void delete(long id) {
        images.findById(id).ifPresent(this::remove);
    }

    /** Images that no text of the user embeds. */
    @Transactional(readOnly = true)
    public List<NoteImage> unused() {
        final long ownerId = currentUser.currentUser().getId();
        return list().stream().filter(image -> !references.isReferenced(ownerId, image.getFileName())).toList();
    }

    /** Deletes the unused images; returns their number. */
    @Transactional
    public int deleteUnused() {
        final List<NoteImage> unused = unused();
        unused.forEach(this::remove);
        return unused.size();
    }

    private void remove(NoteImage image) {
        images.delete(image);
        storage.delete(image.getImageKey());
    }
}
