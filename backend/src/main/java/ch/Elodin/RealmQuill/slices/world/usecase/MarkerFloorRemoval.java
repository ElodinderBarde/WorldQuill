package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryImageRemovalListener;

import org.springframework.stereotype.Component;

/** A deleted interior floor takes its markers and their notes with it. */
@Component
public class MarkerFloorRemoval implements GalleryImageRemovalListener {

    private final MapMarkerInteractor markers;

    public MarkerFloorRemoval(MapMarkerInteractor markers) {
        this.markers = markers;
    }

    @Override
    public void beforeImageRemoved(GalleryImage image) {
        if (image.getSubject() == ImageSubject.SHOP_INTERIOR) {
            markers.deleteAllOnFloor(image.getId());
        }
    }
}
