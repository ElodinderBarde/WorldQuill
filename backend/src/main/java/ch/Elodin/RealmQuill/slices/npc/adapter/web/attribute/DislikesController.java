package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Dislikes;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dislikes")
public class DislikesController extends SharedListController<Dislikes, Integer> {

    public DislikesController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Dislikes.class));
    }
}
