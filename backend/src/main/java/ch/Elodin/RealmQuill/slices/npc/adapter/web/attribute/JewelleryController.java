package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Jewellery;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jewellery")
public class JewelleryController extends SharedListController<Jewellery, Integer> {

    public JewelleryController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Jewellery.class));
    }
}
