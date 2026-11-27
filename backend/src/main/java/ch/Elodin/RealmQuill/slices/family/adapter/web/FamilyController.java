package ch.Elodin.RealmQuill.slices.family.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.family.entity.Family;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/families")
public class FamilyController extends LookupController<Family, Integer> {

    public FamilyController(LookupInteractorFactory lookups) {
        super(lookups.forType(Family.class));
    }
}
