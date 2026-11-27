package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.KleidungQuali;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/clothing-qualities")
public class KleidungQualiController extends LookupController<KleidungQuali, Integer> {

    public KleidungQualiController(LookupInteractorFactory lookups) {
        super(lookups.forType(KleidungQuali.class));
    }
}
