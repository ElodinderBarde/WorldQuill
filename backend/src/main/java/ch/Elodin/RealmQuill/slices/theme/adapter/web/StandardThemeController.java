package ch.Elodin.RealmQuill.slices.theme.adapter.web;

import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeDTO;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.StandardThemeInteractor;
import ch.Elodin.RealmQuill.slices.theme.usecase.standard.ThemeBackground;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.WebRequest;

import java.time.Duration;
import java.util.List;

/**
 * Standard themes, public (the login page shows them too). The browser loads the background through CSS url(...),
 * which sends no login token; therefore the image path must be public as well.
 */
@RestController
@RequestMapping("/api/themes/standard")
public class StandardThemeController {

    // The URL contains the version (?v=), so a new image has a new URL: a long cache time is safe.
    private static final Duration BACKGROUND_CACHE_TIME = Duration.ofDays(30);

    private final StandardThemeInteractor interactor;

    public StandardThemeController(StandardThemeInteractor interactor) {
        this.interactor = interactor;
    }

    @GetMapping
    public List<StandardThemeDTO> getAll() {
        return interactor.getAll();
    }

    @GetMapping("/{id}/background")
    public ResponseEntity<byte[]> getBackground(@PathVariable int id, WebRequest request) {
        final ThemeBackground background = interactor.getBackground(id);
        final String etag = "\"" + background.version() + "\"";
        if (request.checkNotModified(etag)) {
            // Spring has already written the answer 304 Not Modified.
            return null;
        }
        return ResponseEntity.ok()
                .eTag(etag)
                .cacheControl(CacheControl.maxAge(BACKGROUND_CACHE_TIME).cachePublic())
                .contentType(MediaType.parseMediaType(background.image().type().mediaType()))
                .body(background.image().content());
    }
}
