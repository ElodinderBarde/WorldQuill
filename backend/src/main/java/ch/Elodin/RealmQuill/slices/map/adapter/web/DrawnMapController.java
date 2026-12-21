package ch.Elodin.RealmQuill.slices.map.adapter.web;

import ch.Elodin.RealmQuill.slices.map.usecase.DrawnMapInteractor;
import ch.Elodin.RealmQuill.slices.map.usecase.ShopInteriors;
import ch.Elodin.RealmQuill.slices.map.usecase.MapRenders;
import ch.Elodin.RealmQuill.slices.map.usecase.model.CreateMapRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DrawnMapDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DrawnMapSummaryDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.MapPlaceDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PlaceMapDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishResultDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.RenderLayerRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.SaveDocumentRequest;
import ch.Elodin.RealmQuill.slices.map.usecase.model.SavedVersionDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.UpdateMapRequest;
import org.springframework.http.CacheControl;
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
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/** Maps of the Map Maker (docs/API.md, section "Karten"). */
@RestController
@RequestMapping("/api/maps")
public class DrawnMapController {

    private final DrawnMapInteractor maps;
    private final ShopInteriors shopInteriors;

    public DrawnMapController(DrawnMapInteractor maps, ShopInteriors shopInteriors) {
        this.maps = maps;
        this.shopInteriors = shopInteriors;
    }

    @GetMapping
    public List<DrawnMapSummaryDTO> list() {
        return maps.list();
    }

    @GetMapping("/{id}")
    public DrawnMapDTO get(@PathVariable long id) {
        return maps.get(id);
    }

    @PostMapping
    public DrawnMapDTO create(@RequestBody CreateMapRequest request) {
        return maps.create(request);
    }

    /** Autosave. 409 VERSION_CONFLICT when the version is stale; 400 on a live map. */
    @PutMapping("/{id}/document")
    public SavedVersionDTO saveDocument(@PathVariable long id, @RequestBody SaveDocumentRequest request) {
        return maps.saveDocument(id, request.version(), request.document());
    }

    @PutMapping("/{id}")
    public DrawnMapSummaryDTO update(@PathVariable long id, @RequestBody UpdateMapRequest request) {
        return maps.update(id, request);
    }

    /** Open draft of a live map, or a new one. On a draft: the draft itself. */
    @PostMapping("/{id}/draft")
    public DrawnMapDTO startEditing(@PathVariable long id) {
        return maps.startEditing(id);
    }

    @PostMapping("/{id}/copy")
    public DrawnMapDTO duplicate(@PathVariable long id) {
        return maps.duplicate(id);
    }

    /** Answer: the live map (on a draft of a live map: the live map with its own id). */
    @PostMapping("/{id}/publish")
    public PublishResultDTO publish(@PathVariable long id, @RequestBody PublishRequest request) {
        return maps.publish(id, request.version(), request.options());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        maps.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping(path = "/{id}/preview", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> savePreview(@PathVariable long id, @RequestPart("file") MultipartFile file)
            throws IOException {
        maps.savePreview(id, file.getBytes());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/preview")
    public ResponseEntity<byte[]> preview(@PathVariable long id) {
        // The list loads the preview with ?v=<updatedAt>; no caching here keeps the picture current anyway.
        return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).cacheControl(CacheControl.noCache())
                .body(maps.preview(id));
    }

    /**
     * Part "layers": JSON list of RenderLayerRequest; parts "files": one picture per layer, same order.
     * version: required for a draft (pictures rendered before publishing), ignored for a live map.
     */
    @PutMapping(path = "/{id}/render", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> saveRender(@PathVariable long id, @RequestParam(name = "version", required = false) Long version,
                                           @RequestPart("layers") List<RenderLayerRequest> layers,
                                           @RequestPart("files") List<MultipartFile> files) throws IOException {
        final List<byte[]> pictures = new ArrayList<>();
        for (final MultipartFile file : files) {
            pictures.add(file.getBytes());
        }
        maps.saveRender(id, version, layers, pictures);
        return ResponseEntity.noContent().build();
    }

    /** Layer pictures of a map, bottom first: [{ key, name, kind, level, hiddenByDefault }]. */
    @GetMapping("/{id}/render")
    public List<RenderLayerDTO> renderedLayers(@PathVariable long id) {
        return maps.renderedLayers(id);
    }

    @GetMapping("/{id}/render/{layerKey}")
    public ResponseEntity<byte[]> renderedLayer(@PathVariable long id, @PathVariable String layerKey) {
        final MapRenders.Picture picture = maps.renderedLayer(id, layerKey);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(picture.contentType()))
                .cacheControl(CacheControl.noCache()).body(picture.content());
    }

    /** Live map of a place; 204 when the place has none. */
    @GetMapping("/places/{placeId}/live")
    public ResponseEntity<PlaceMapDTO> liveMapOfPlace(@PathVariable long placeId) {
        return maps.liveMapOfPlace(placeId).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    /** Live world map (type WORLD) of a world; 204 when the world has none. */
    @GetMapping("/worlds/{worldId}/live")
    public ResponseEntity<PlaceMapDTO> liveMapOfWorld(@PathVariable long worldId) {
        return maps.liveMapOfWorld(worldId).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    /** Live interior map of a shop (generated from its building stamp); 204 when the shop has none. */
    @GetMapping("/shops/{shopId}/interior")
    public ResponseEntity<PlaceMapDTO> liveInteriorOfShop(@PathVariable int shopId) {
        return shopInteriors.liveInteriorOfShop(shopId).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/places")
    public List<MapPlaceDTO> places(@RequestParam(required = false) Long worldId) {
        return maps.places(worldId);
    }

    @GetMapping("/worlds")
    public List<MapPlaceDTO> worlds() {
        return maps.worlds();
    }
}
