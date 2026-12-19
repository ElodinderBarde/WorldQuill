package ch.Elodin.RealmQuill.slices.notes.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.notes.usecase.NoteImageInteractor;
import ch.Elodin.RealmQuill.slices.notes.usecase.model.response.NoteImageDTO;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Map;

/** Images of the Markdown texts; a text embeds one with ![[fileName]]. */
@RestController
@RequestMapping("/api/note-images")
public class NoteImageController {

    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;

    private final NoteImageInteractor images;

    public NoteImageController(NoteImageInteractor images) {
        this.images = images;
    }

    @GetMapping
    public List<NoteImageDTO> list() {
        return images.list().stream().map(NoteImageDTO::of).toList();
    }

    /** PNG, JPEG, WebP or GIF (animated too), max. 10 MB. The answer carries the final name (a taken name gets a number). */
    @PostMapping
    public NoteImageDTO upload(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty() || file.getSize() > MAX_IMAGE_BYTES) {
            throw new IllegalArgumentException("Bild fehlt oder ist groesser als 10 MB.");
        }
        try {
            return NoteImageDTO.of(images.upload(file.getOriginalFilename(), file.getBytes()));
        } catch (IOException e) {
            throw new UncheckedIOException("Upload konnte nicht gelesen werden", e);
        }
    }

    /** Query parameter instead of a path part: a name can hold dots and spaces. */
    @GetMapping("/content")
    public ResponseEntity<byte[]> content(@RequestParam String name) {
        final StoredImage image = images.content(name);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.type().mediaType()))
                .cacheControl(CacheControl.noCache()).body(image.content());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        images.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** Images that no text embeds (preview of the clean-up). */
    @GetMapping("/unused")
    public List<NoteImageDTO> unused() {
        return images.unused().stream().map(NoteImageDTO::of).toList();
    }

    @DeleteMapping("/unused")
    public Map<String, Integer> deleteUnused() {
        return Map.of("deleted", images.deleteUnused());
    }
}
