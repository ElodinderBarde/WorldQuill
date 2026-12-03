package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Ideals;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ideals")
public class IdealsController extends SharedListController<Ideals, Integer> {

    public IdealsController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Ideals.class));
    }
}
