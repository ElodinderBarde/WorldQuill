package ch.Elodin.RealmQuill.slices.mapasset.usecase;

import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetFileType;

import java.util.Optional;

/** Port: small picture for the library. Empty when the original serves as thumbnail. */
public interface AssetThumbnailMaker {

    Optional<byte[]> thumbnail(byte[] content, AssetFileType type);
}
