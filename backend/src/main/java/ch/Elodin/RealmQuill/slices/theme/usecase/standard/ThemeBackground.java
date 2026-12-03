package ch.Elodin.RealmQuill.slices.theme.usecase.standard;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;

/** Background image of a standard theme; version changes with every new image (ETag of the response). */
public record ThemeBackground(StoredImage image, String version) {
}
