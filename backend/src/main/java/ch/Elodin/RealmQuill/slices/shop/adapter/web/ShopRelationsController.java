package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shop-relations")
public class ShopRelationsController extends LookupController<ShopRelations, Integer> {

    public ShopRelationsController(LookupInteractorFactory lookups) {
        super(lookups.forType(ShopRelations.class));
    }
}
