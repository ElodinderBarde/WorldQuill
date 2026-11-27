package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopCustomer;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shop-customers")
public class ShopCustomerController extends LookupController<ShopCustomer, Integer> {

    public ShopCustomerController(LookupInteractorFactory lookups) {
        super(lookups.forType(ShopCustomer.class));
    }
}
