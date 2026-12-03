package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Haircolor;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hair-colors")
public class HaircolorController extends SharedListController<Haircolor, Integer> {

    public HaircolorController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Haircolor.class));
    }
}
