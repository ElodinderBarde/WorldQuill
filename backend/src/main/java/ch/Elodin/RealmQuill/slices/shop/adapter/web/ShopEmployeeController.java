package ch.Elodin.RealmQuill.slices.shop.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shop-employees")
public class ShopEmployeeController extends LookupController<ShopEmployee, Integer> {

    public ShopEmployeeController(LookupInteractorFactory lookups) {
        super(lookups.forType(ShopEmployee.class));
    }
}
