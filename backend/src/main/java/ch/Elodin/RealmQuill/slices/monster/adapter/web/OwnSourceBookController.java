package ch.Elodin.RealmQuill.slices.monster.adapter.web;

import ch.Elodin.RealmQuill.slices.monster.usecase.OwnSourceBookInteractor;
import ch.Elodin.RealmQuill.slices.monster.usecase.model.response.OwnSourceBookDTO;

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
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

/** Own PDF copies of source books of the current user (settings, "Quellbücher"). */
@RestController
@RequestMapping("/api/own-source-books")
public class OwnSourceBookController {

    /** The books with the used space and the limits, so the page can check a file before the upload. */
    public record OwnSourceBooksDTO(List<OwnSourceBookDTO> books, long usedBytes, long quotaBytes, long maxFileBytes) {
    }

    private final OwnSourceBookInteractor ownBooks;

    public OwnSourceBookController(OwnSourceBookInteractor ownBooks) {
        this.ownBooks = ownBooks;
    }

    @GetMapping
    public OwnSourceBooksDTO list() {
        return new OwnSourceBooksDTO(ownBooks.list().stream().map(OwnSourceBookDTO::of).toList(), ownBooks.usedBytes(),
                OwnSourceBookInteractor.QUOTA_BYTES, OwnSourceBookInteractor.MAX_FILE_BYTES);
    }

    /** name: the source of the monsters (for example "DnD5e_-_Monsterhandbuch"); the same name replaces the file. */
    @PostMapping
    public OwnSourceBookDTO upload(@RequestParam String name, @RequestParam("file") MultipartFile file) {
        try (InputStream content = file.getInputStream()) {
            return OwnSourceBookDTO.of(ownBooks.add(name, file.getSize(), content));
        } catch (IOException e) {
            throw new UncheckedIOException("Upload konnte nicht gelesen werden", e);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        ownBooks.delete(id);
        return ResponseEntity.noContent().build();
    }
}
