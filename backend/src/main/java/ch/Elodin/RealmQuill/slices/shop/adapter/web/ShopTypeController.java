package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopType;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shop-types")
public class ShopTypeController extends LookupController<ShopType, Integer> {

    public ShopTypeController(LookupInteractorFactory lookups) {
        super(lookups.forType(ShopType.class));
    }
}
