package ch.Elodin.RealmQuill.slices.backup.framework.storage;

import ch.Elodin.RealmQuill.slices.backup.usecase.BackupFiles;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;
import ch.Elodin.RealmQuill.slices.map.usecase.MapFileStorage;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetFileType;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.SvgSanitizer;

import java.util.Optional;

/**
 * Files of the Map Maker for the backup (asset files, thumbnails, map previews). An archive may come from anywhere,
 * so the import accepts only what an upload accepts: PNG, WebP or SVG whose content fits the extension; an SVG goes
 * through the same cleaning as at the upload (no scripts, no external links).
 */
public class MapBackupFiles implements BackupFiles {

    private final MapFileStorage storage;
    private final SvgSanitizer svgSanitizer;

    public MapBackupFiles(MapFileStorage storage, SvgSanitizer svgSanitizer) {
        this.storage = storage;
        this.svgSanitizer = svgSanitizer;
    }

    @Override
    public Optional<BackupFile> load(String key) {
        final int dot = key.lastIndexOf('.');
        if (dot <= 0) {
            return Optional.empty();
        }
        return storage.load(key).map(content -> new BackupFile(content, key.substring(dot + 1)));
    }

    @Override
    public Optional<String> store(BackupFile file) {
        final byte[] content = file.content();
        final Optional<AssetFileType> type = AssetFileType.ofContent(content)
                .filter(detected -> detected.fileExtension().equals(file.extension()));
        if (type.isEmpty()) {
            return Optional.empty();
        }
        try {
            final byte[] stored = type.get() == AssetFileType.SVG ? svgSanitizer.sanitize(content) : content;
            return Optional.of(storage.store(stored, type.get().fileExtension()));
        } catch (IllegalArgumentException e) {
            // The cleaning refuses a broken SVG: the row is then treated like a row without file.
            return Optional.empty();
        }
    }
}
