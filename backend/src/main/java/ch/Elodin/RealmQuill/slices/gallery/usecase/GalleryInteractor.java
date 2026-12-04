package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.image.ImageStorage;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/**
 * Images of monsters, shops, clans and places. A single subject (clan crest, map of a place) keeps only the
 * newest image. The images of an entity have an order (floors of a shop interior); a new image comes last.
 * Deleting an image removes its file too.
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
        final List<GalleryImage> existing = gateway.findBySubject(subject, subjectId);
        if (subject.isSingle()) {
            existing.forEach(this::remove);
        }
        final GalleryImage entry = new GalleryImage();
        entry.setSubject(subject);
        entry.setSubjectId(subjectId);
        entry.setCaption(validCaption);
        entry.setSortOrder(subject.isSingle() || existing.isEmpty() ? 0 : existing.getLast().getSortOrder() + 1);
        entry.setImageKey(imageStorage.store(image));
        entry.setCreatedAt(clock.instant());
        return gateway.save(entry);
    }

    /** imageIds: every image of the entity exactly once, in the new order. Returns the images in that order. */
    @Transactional
    public List<GalleryImage> reorder(ImageSubject subject, int subjectId, List<Long> imageIds) {
        subjectCheck.requireVisible(subject, subjectId);
        final List<GalleryImage> images = gateway.findBySubject(subject, subjectId);
        final Map<Long, GalleryImage> imageById = images.stream()
                .collect(Collectors.toMap(GalleryImage::getId, Function.identity()));
        if (!isPermutation(imageIds, imageById.keySet())) {
            throw new IllegalArgumentException("Die Reihenfolge muss jedes Bild genau einmal enthalten.");
        }
        final List<GalleryImage> ordered = imageIds.stream().map(imageById::get).toList();
        IntStream.range(0, ordered.size()).forEach(index -> ordered.get(index).setSortOrder(index));
        ordered.forEach(gateway::save);
        return ordered;
    }

    @Transactional
    public GalleryImage rename(long imageId, String caption) {
        final GalleryImage entry = gateway.getById(imageId);
        entry.setCaption(validCaption(caption));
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

    private static boolean isPermutation(List<Long> imageIds, Set<Long> existingIds) {
        return imageIds != null && imageIds.stream().noneMatch(Objects::isNull) && imageIds.size() == existingIds.size()
                && existingIds.equals(Set.copyOf(imageIds));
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
