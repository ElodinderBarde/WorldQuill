package ch.Elodin.RealmQuill.slices.settlement.adapter.web;

import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeAdminInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogNameRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeAdminCatalogDTO;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin page, section "Ladentypen und Positionen" (docs/API.md, section Admin). Only admins (the use case checks the
 * role, 403 otherwise). Every change answers with the whole catalog, so the page shows the new counts at once.
 */
@RestController
@RequestMapping("/api/admin")
public class ShopTypeAdminController {

    private final ShopTypeAdminInteractor catalog;

    public ShopTypeAdminController(ShopTypeAdminInteractor catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/shop-catalog")
    public ShopTypeAdminCatalogDTO list() {
        return catalog.catalog();
    }

    /** 409: the name exists already. */
    @PostMapping("/shop-types")
    public ShopTypeAdminCatalogDTO createShopType(@RequestBody CatalogNameRequest request) {
        return catalog.createShopType(request);
    }

    @PutMapping("/shop-types/{id}")
    public ShopTypeAdminCatalogDTO renameShopType(@PathVariable long id, @RequestBody CatalogNameRequest request) {
        return catalog.renameShopType(id, request);
    }

    /** 409: shops or settlement rules still use the type. */
    @DeleteMapping("/shop-types/{id}")
    public ShopTypeAdminCatalogDTO deleteShopType(@PathVariable long id) {
        return catalog.deleteShopType(id);
    }

    @PutMapping("/shop-types/{id}/positions/{positionId}")
    public ShopTypeAdminCatalogDTO linkPosition(@PathVariable long id, @PathVariable long positionId) {
        return catalog.linkPosition(id, positionId);
    }

    @DeleteMapping("/shop-types/{id}/positions/{positionId}")
    public ShopTypeAdminCatalogDTO unlinkPosition(@PathVariable long id, @PathVariable long positionId) {
        return catalog.unlinkPosition(id, positionId);
    }

    @PostMapping("/job-positions")
    public ShopTypeAdminCatalogDTO createJobPosition(@RequestBody CatalogNameRequest request) {
        return catalog.createJobPosition(request);
    }

    @PutMapping("/job-positions/{id}")
    public ShopTypeAdminCatalogDTO renameJobPosition(@PathVariable long id, @RequestBody CatalogNameRequest request) {
        return catalog.renameJobPosition(id, request);
    }

    /** Also removes the position from every shop type. */
    @DeleteMapping("/job-positions/{id}")
    public ShopTypeAdminCatalogDTO deleteJobPosition(@PathVariable long id) {
        return catalog.deleteJobPosition(id);
    }
}
