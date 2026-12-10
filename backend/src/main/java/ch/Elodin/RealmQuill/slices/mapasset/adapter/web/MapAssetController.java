package ch.Elodin.RealmQuill.slices.mapasset.adapter.web;

import ch.Elodin.RealmQuill.slices.map.entity.MapType;
import ch.Elodin.RealmQuill.slices.mapasset.entity.AssetSection;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.MapAssetInteractor;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.AssetDataRequest;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.AssetFile;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.AssetOrderRequest;
import ch.Elodin.RealmQuill.slices.mapasset.usecase.model.MapAssetDTO;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.util.List;

/** Asset library of the Map Maker (docs/API.md, section "Assets"). */
@RestController
@RequestMapping("/api/map-assets")
public class MapAssetController {

    // A file with a revision number never changes: the browser may keep it long.
    private static final Duration REVISION_CACHE = Duration.ofDays(365);
    // Even if a browser opens an SVG directly, nothing in it may run or load.
    private static final String SVG_POLICY = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";

    private final MapAssetInteractor assets;

    public MapAssetController(MapAssetInteractor assets) {
        this.assets = assets;
    }

    @GetMapping
    public List<MapAssetDTO> list(@RequestParam(required = false) MapType mapType,
                                  @RequestParam(required = false) AssetSection section) {
        return assets.list(mapType, section);
    }

    /** Multipart: part "data" (JSON, AssetDataRequest) and part "file" (SVG, PNG or WebP). */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MapAssetDTO upload(@RequestPart("data") AssetDataRequest data, @RequestPart("file") MultipartFile file)
            throws IOException {
        return assets.upload(data, file.getBytes());
    }

    @PutMapping("/{id}")
    public MapAssetDTO update(@PathVariable long id, @RequestBody AssetDataRequest data) {
        return assets.update(id, data);
    }

    /** New file: new revision of the same asset. */
    @PutMapping(path = "/{id}/file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MapAssetDTO replaceFile(@PathVariable long id, @RequestPart("file") MultipartFile file) throws IOException {
        return assets.replaceFile(id, file.getBytes());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        assets.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/order")
    public ResponseEntity<Void> saveOrder(@RequestBody AssetOrderRequest request) {
        assets.saveOrder(request.section(), request.assetIds());
        return ResponseEntity.noContent().build();
    }

    /** ?rev=n: this revision (cached long); without: the current revision (checked with ETag). */
    @GetMapping("/{id}/file")
    public ResponseEntity<byte[]> file(@PathVariable long id, @RequestParam(name = "rev", required = false) Integer revision,
                                       @RequestHeader(name = HttpHeaders.IF_NONE_MATCH, required = false) String ifNoneMatch) {
        return respond(assets.file(id, revision), revision != null, ifNoneMatch);
    }

    @GetMapping("/{id}/thumbnail")
    public ResponseEntity<byte[]> thumbnail(@PathVariable long id,
                                            @RequestHeader(name = HttpHeaders.IF_NONE_MATCH, required = false) String ifNoneMatch) {
        return respond(assets.thumbnail(id), false, ifNoneMatch);
    }

    private static ResponseEntity<byte[]> respond(AssetFile file, boolean immutable, String ifNoneMatch) {
        final String etag = "\"" + file.tag() + "\"";
        final CacheControl cache = immutable ? CacheControl.maxAge(REVISION_CACHE).cachePrivate() : CacheControl.noCache();
        if (etag.equals(ifNoneMatch)) {
            return ResponseEntity.status(HttpStatus.NOT_MODIFIED).eTag(etag).cacheControl(cache).build();
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.type().mediaType()))
                .eTag(etag)
                .cacheControl(cache)
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Security-Policy", SVG_POLICY)
                .body(file.content());
    }
}
