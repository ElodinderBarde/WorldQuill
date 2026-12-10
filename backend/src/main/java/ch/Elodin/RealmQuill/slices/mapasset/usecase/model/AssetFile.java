package ch.Elodin.RealmQuill.slices.mapasset.usecase.model;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetFileType;

/** Content of an asset file with its format and a tag for HTTP caching (ETag). */
public record AssetFile(byte[] content, AssetFileType type, String tag) {
}
