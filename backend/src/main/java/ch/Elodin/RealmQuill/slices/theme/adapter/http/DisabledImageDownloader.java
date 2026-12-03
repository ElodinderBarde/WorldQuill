package ch.Elodin.RealmQuill.slices.theme.adapter.http;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.ImageDownloader;

import java.util.Optional;

/** Download switched off (THEME_IMAGE_DOWNLOAD=false, for example a server without internet): links stay. */
public class DisabledImageDownloader implements ImageDownloader {

    @Override
    public Optional<StoredImage> download(String url) {
        return Optional.empty();
    }
}
