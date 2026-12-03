package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Beardstyle;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/beard-styles")
public class BeardstyleController extends SharedListController<Beardstyle, Integer> {

    public BeardstyleController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Beardstyle.class));
    }
}
