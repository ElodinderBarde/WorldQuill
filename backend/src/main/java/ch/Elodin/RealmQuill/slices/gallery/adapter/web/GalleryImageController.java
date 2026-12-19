package ch.Elodin.RealmQuill.slices.gallery.adapter.web;

import ch.Elodin.RealmQuill.core.usecase.image.ImageType;
import ch.Elodin.RealmQuill.core.usecase.image.StoredImage;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import ch.Elodin.RealmQuill.slices.gallery.usecase.GalleryInteractor;
import ch.Elodin.RealmQuill.slices.gallery.usecase.model.GalleryImageDTO;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;

/** Images of monsters (MONSTER), shops (SHOP_INTERIOR), clans (CLAN_CREST), places (LOCATION_MAP)
 * and worlds (WORLD_MAP). */
@RestController
@RequestMapping("/api/gallery-images")
public class GalleryImageController {

    // Maps of a region can be large scans; the upload limit of the server (UPLOAD_MAX_FILE_SIZE) applies too.
    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;

    private final GalleryInteractor gallery;

    /** imageIds: every image of the entity, in the new order. */
    public record OrderRequest(ImageSubject subject, int subjectId, List<Long> imageIds) {
    }

    /** caption empty: no caption. */
    public record CaptionRequest(String caption) {
    }

    public GalleryImageController(GalleryInteractor gallery) {
        this.gallery = gallery;
    }

    /** With subjectId: the images of one entity. Without: all images of the subject (for example all maps). */
    @GetMapping
    public List<GalleryImageDTO> list(@RequestParam ImageSubject subject, @RequestParam(required = false) Integer subjectId) {
        final var images = subjectId == null ? gallery.listAll(subject) : gallery.list(subject, subjectId);
        return images.stream().map(GalleryImageDTO::of).toList();
    }

    /** PNG, JPEG or WebP, max. 10 MB. Clan crest and map replace the existing image. */
    @PostMapping
    public GalleryImageDTO upload(@RequestParam ImageSubject subject, @RequestParam int subjectId,
                                  @RequestParam("file") MultipartFile file,
                                  @RequestParam(required = false) String caption) {
        if (file.isEmpty() || file.getSize() > MAX_IMAGE_BYTES) {
            throw new IllegalArgumentException("Bild fehlt oder ist groesser als 10 MB.");
        }
        final ImageType type = ImageType.ofFileName(file.getOriginalFilename())
                .orElseThrow(() -> new IllegalArgumentException("Nur PNG, JPEG, WebP oder GIF."));
        try {
            return GalleryImageDTO.of(gallery.add(subject, subjectId, new StoredImage(file.getBytes(), type), caption));
        } catch (IOException e) {
            throw new UncheckedIOException("Upload konnte nicht gelesen werden", e);
        }
    }

    /** New order of the images of one entity (floors of a shop interior); 400 if an image is missing or foreign. */
    @PutMapping("/order")
    public List<GalleryImageDTO> reorder(@RequestBody OrderRequest request) {
        if (request.subject() == null) {
            throw new IllegalArgumentException("Das Thema der Bilder fehlt.");
        }
        return gallery.reorder(request.subject(), request.subjectId(), request.imageIds()).stream()
                .map(GalleryImageDTO::of).toList();
    }

    @PutMapping("/{id}/caption")
    public GalleryImageDTO rename(@PathVariable long id, @RequestBody CaptionRequest request) {
        return GalleryImageDTO.of(gallery.rename(id, request.caption()));
    }

    @GetMapping("/{id}/content")
    public ResponseEntity<byte[]> content(@PathVariable long id) {
        final StoredImage image = gallery.content(id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.type().mediaType())).body(image.content());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        gallery.delete(id);
        return ResponseEntity.noContent().build();
    }
}
