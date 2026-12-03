package ch.Elodin.RealmQuill.slices.gallery.usecase;

import ch.Elodin.RealmQuill.slices.gallery.entity.GalleryImage;

/**
 * Other slices that hang data on an image (for example the markers of an interior floor) remove it here, before
 * the image goes. The foreign key would delete their rows too, but not their notes.
 */
public interface GalleryImageRemovalListener {

    void beforeImageRemoved(GalleryImage image);
}
