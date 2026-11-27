package ch.Elodin.RealmQuill.slices.world.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.world.entity.GovernmentType;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/government-types")
public class GovernmentTypeController extends LookupController<GovernmentType, Integer> {

    public GovernmentTypeController(LookupInteractorFactory lookups) {
        super(lookups.forType(GovernmentType.class));
    }
}
