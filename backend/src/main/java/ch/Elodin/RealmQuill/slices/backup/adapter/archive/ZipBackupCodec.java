package ch.Elodin.RealmQuill.slices.backup.adapter.archive;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupArchive;
import ch.Elodin.RealmQuill.slices.backup.usecase.model.BackupFile;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.UncheckedIOException;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;

/**
 * File format of a backup: a ZIP with
 * <ul>
 *   <li>manifest.json: format version, time of the export, list of the tables</li>
 *   <li>data/&lt;table&gt;.json: rows of one table as a JSON array</li>
 *   <li>images/&lt;key&gt;.&lt;png|jpg|webp&gt;: stored images</li>
 *   <li>files/&lt;key&gt;.&lt;extension&gt;: stored files of the Map Maker (since format version 2)</li>
 *   <li>notes/…/&lt;title&gt;.md: the notes as Markdown (for people; the import reads only the JSON data)</li>
 * </ul>
 * Reading has limits against oversized or manipulated files (ZIP bomb).
 */
public class ZipBackupCodec {

    static final String MANIFEST = "manifest.json";
    static final String DATA_FOLDER = "data/";
    static final String IMAGE_FOLDER = "images/";
    static final String FILE_FOLDER = "files/";
    // Extension of a stored file: the import checks the content itself (BackupFiles), the name only has to be plain.
    private static final Pattern FILE_EXTENSION = Pattern.compile("[a-z0-9]{1,5}");
    private static final String JSON_EXTENSION = ".json";
    private static final int MAX_ENTRIES = 20_000;
    private static final long MAX_ENTRY_BYTES = 50L * 1024 * 1024;
    private static final long MAX_TOTAL_BYTES = 300L * 1024 * 1024;
    private static final int BUFFER_SIZE = 8192;
    private static final TypeReference<List<Map<String, Object>>> ROWS = new TypeReference<>() { };

    private final ObjectMapper json;

    public ZipBackupCodec(ObjectMapper json) {
        this.json = json;
    }

    public void write(BackupArchive archive, OutputStream target) {
        try (ZipOutputStream zip = new ZipOutputStream(target, StandardCharsets.UTF_8)) {
            put(zip, MANIFEST, json.writerWithDefaultPrettyPrinter().writeValueAsBytes(new Manifest(
                    archive.formatVersion(), archive.createdAt(), List.copyOf(archive.rows().keySet()))));
            for (final Map.Entry<String, List<Map<String, Object>>> table : archive.rows().entrySet()) {
                put(zip, DATA_FOLDER + table.getKey() + JSON_EXTENSION, json.writeValueAsBytes(table.getValue()));
            }
            for (final Map.Entry<String, StoredImage> image : archive.images().entrySet()) {
                put(zip, IMAGE_FOLDER + URLEncoder.encode(image.getKey(), StandardCharsets.UTF_8) + "."
                        + image.getValue().type().fileExtension(), image.getValue().content());
            }
            for (final Map.Entry<String, BackupFile> file : archive.files().entrySet()) {
                put(zip, FILE_FOLDER + URLEncoder.encode(file.getKey(), StandardCharsets.UTF_8) + "."
                        + file.getValue().extension(), file.getValue().content());
            }
            for (final Map.Entry<String, String> note : archive.markdown().entrySet()) {
                put(zip, note.getKey(), note.getValue().getBytes(StandardCharsets.UTF_8));
            }
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** @throws IllegalArgumentException if the file is no backup or exceeds the limits */
    public BackupArchive read(InputStream source) {
        final Map<String, List<Map<String, Object>>> rows = new LinkedHashMap<>();
        final Map<String, StoredImage> images = new HashMap<>();
        final Map<String, BackupFile> files = new HashMap<>();
        Manifest manifest = null;
        long total = 0;
        int entries = 0;
        try (ZipInputStream zip = new ZipInputStream(source, StandardCharsets.UTF_8)) {
            for (ZipEntry entry = zip.getNextEntry(); entry != null; entry = zip.getNextEntry()) {
                if (++entries > MAX_ENTRIES) {
                    throw new IllegalArgumentException("Die Sicherung hat zu viele Dateien.");
                }
                final byte[] content = readLimited(zip, MAX_TOTAL_BYTES - total);
                total += content.length;
                final String name = entry.getName();
                if (MANIFEST.equals(name)) {
                    manifest = json.readValue(content, Manifest.class);
                } else if (name.startsWith(DATA_FOLDER) && name.endsWith(JSON_EXTENSION)) {
                    rows.put(name.substring(DATA_FOLDER.length(), name.length() - JSON_EXTENSION.length()), json.readValue(content, ROWS));
                } else if (name.startsWith(IMAGE_FOLDER)) {
                    image(name.substring(IMAGE_FOLDER.length()), content).ifPresent(image -> images.put(image.getKey(), image.getValue()));
                } else if (name.startsWith(FILE_FOLDER)) {
                    file(name.substring(FILE_FOLDER.length()), content).ifPresent(file -> files.put(file.getKey(), file.getValue()));
                }
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Die Datei ist keine lesbare Sicherung (ZIP).", e);
        }
        if (manifest == null) {
            throw new IllegalArgumentException("Die Datei ist keine Sicherung von RealmQuill: manifest.json fehlt.");
        }
        return new BackupArchive(manifest.formatVersion(), manifest.createdAt(), rows, images, Map.of(), files);
    }

    private static void put(ZipOutputStream zip, String name, byte[] content) throws IOException {
        zip.putNextEntry(new ZipEntry(name));
        zip.write(content);
        zip.closeEntry();
    }

    // The size in the ZIP header can lie; only the bytes that really come count.
    private static byte[] readLimited(InputStream entry, long totalLeft) throws IOException {
        final long limit = Math.min(MAX_ENTRY_BYTES, totalLeft);
        final ByteArrayOutputStream content = new ByteArrayOutputStream();
        final byte[] buffer = new byte[BUFFER_SIZE];
        for (int read = entry.read(buffer); read >= 0; read = entry.read(buffer)) {
            if (content.size() + read > limit) {
                throw new IllegalArgumentException("Die Sicherung ist zu gross.");
            }
            content.write(buffer, 0, read);
        }
        return content.toByteArray();
    }

    // The content decides the format; a file whose content does not fit its extension is left out.
    private static Optional<Map.Entry<String, StoredImage>> image(String fileName, byte[] content) {
        final int dot = fileName.lastIndexOf('.');
        if (dot <= 0) {
            return Optional.empty();
        }
        final Optional<ImageType> named = ImageType.ofFileExtension(fileName.substring(dot + 1));
        return ImageType.ofContent(content).filter(type -> named.equals(Optional.of(type)))
                .map(type -> Map.entry(URLDecoder.decode(fileName.substring(0, dot), StandardCharsets.UTF_8),
                        new StoredImage(content, type)));
    }

    private static Optional<Map.Entry<String, BackupFile>> file(String fileName, byte[] content) {
        final int dot = fileName.lastIndexOf('.');
        if (dot <= 0 || !FILE_EXTENSION.matcher(fileName.substring(dot + 1)).matches()) {
            return Optional.empty();
        }
        return Optional.of(Map.entry(URLDecoder.decode(fileName.substring(0, dot), StandardCharsets.UTF_8),
                new BackupFile(content, fileName.substring(dot + 1))));
    }

    /** Content of manifest.json. */
    record Manifest(int formatVersion, String createdAt, List<String> tables) {
    }
}
