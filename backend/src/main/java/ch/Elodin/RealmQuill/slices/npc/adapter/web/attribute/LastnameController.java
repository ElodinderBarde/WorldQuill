package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/last-names")
public class LastnameController extends SharedListController<Lastname, Integer> {

    public LastnameController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Lastname.class));
    }
}
