package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

import java.util.Optional;

/** Port: loads an image from a link. Empty when the link fails, is too large or is no PNG, JPEG or WebP. */
public interface ImageDownloader {

    Optional<StoredImage> download(String url);
}
