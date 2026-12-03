package ch.Elodin.RealmQuill.slices.world.adapter.persistence;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryImageGateway;
import ch.Elodin.RealmQuill.slices.world.usecase.InteriorFloorCheck;

import org.springframework.stereotype.Component;

/** A floor is a gallery image of a shop interior; the gallery gateway sees only the images of the current user. */
@Component
public class GalleryInteriorFloorCheck implements InteriorFloorCheck {

    private static final String FLOOR = "Stockwerk";

    private final GalleryImageGateway gallery;

    public GalleryInteriorFloorCheck(GalleryImageGateway gallery) {
        this.gallery = gallery;
    }

    @Override
    public void requireFloor(long imageId) {
        final GalleryImage image = gallery.findById(imageId).orElseThrow(() -> new NotFoundException(FLOOR, imageId));
        if (image.getSubject() != ImageSubject.SHOP_INTERIOR) {
            throw new NotFoundException(FLOOR, imageId);
        }
    }
}
