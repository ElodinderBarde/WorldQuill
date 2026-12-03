package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Hairstyle;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hair-styles")
public class HairstyleController extends SharedListController<Hairstyle, Integer> {

    public HairstyleController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Hairstyle.class));
    }
}
