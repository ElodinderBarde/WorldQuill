package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;

/**
 * Images of monsters, shops, clans and places. A single subject (clan crest, map of a place) keeps only the
 * newest image. Deleting an image removes its file too.
 */
public class GalleryInteractor {

    private final GalleryImageGateway gateway;
    private final ImageStorage imageStorage;
    private final ImageSubjectCheck subjectCheck;
    private final Clock clock;
    private final List<GalleryImageRemovalListener> removalListeners;

    public GalleryInteractor(GalleryImageGateway gateway, ImageStorage imageStorage, ImageSubjectCheck subjectCheck,
                             Clock clock, List<GalleryImageRemovalListener> removalListeners) {
        this.gateway = gateway;
        this.imageStorage = imageStorage;
        this.subjectCheck = subjectCheck;
        this.clock = clock;
        this.removalListeners = List.copyOf(removalListeners);
    }

    @Transactional(readOnly = true)
    public List<GalleryImage> list(ImageSubject subject, int subjectId) {
        subjectCheck.requireVisible(subject, subjectId);
        return gateway.findBySubject(subject, subjectId);
    }

    /** Every image of one kind, for example all uploaded maps (the map view shows them instead of the old path). */
    @Transactional(readOnly = true)
    public List<GalleryImage> listAll(ImageSubject subject) {
        return gateway.findBySubject(subject);
    }

    @Transactional
    public GalleryImage add(ImageSubject subject, int subjectId, StoredImage image, String caption) {
        subjectCheck.requireVisible(subject, subjectId);
        final String validCaption = validCaption(caption);
        if (subject.isSingle()) {
            gateway.findBySubject(subject, subjectId).forEach(this::remove);
        }
        final GalleryImage entry = new GalleryImage();
        entry.setSubject(subject);
        entry.setSubjectId(subjectId);
        entry.setCaption(validCaption);
        entry.setImageKey(imageStorage.store(image));
        entry.setCreatedAt(clock.instant());
        return gateway.save(entry);
    }

    @Transactional(readOnly = true)
    public StoredImage content(long imageId) {
        final GalleryImage entry = gateway.getById(imageId);
        return imageStorage.load(entry.getImageKey())
                .orElseThrow(() -> new NotFoundException("Bilddatei", entry.getImageKey()));
    }

    @Transactional
    public void delete(long imageId) {
        remove(gateway.getById(imageId));
    }

    /** The entity is deleted: its images go with it. */
    @Transactional
    public void deleteAllOf(ImageSubject subject, int subjectId) {
        gateway.findBySubject(subject, subjectId).forEach(this::remove);
    }

    private void remove(GalleryImage entry) {
        removalListeners.forEach(listener -> listener.beforeImageRemoved(entry));
        gateway.delete(entry);
        imageStorage.delete(entry.getImageKey());
    }

    private static String validCaption(String caption) {
        if (caption == null || caption.isBlank()) {
            return null;
        }
        final String trimmed = caption.trim();
        if (trimmed.length() > GalleryImage.MAX_CAPTION_LENGTH) {
            throw new IllegalArgumentException("Die Beschriftung ist laenger als " + GalleryImage.MAX_CAPTION_LENGTH + " Zeichen.");
        }
        return trimmed;
    }
}
