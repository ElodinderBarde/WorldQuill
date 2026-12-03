package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/genders")
public class GenderController extends SharedListController<Gender, Integer> {

    public GenderController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(Gender.class));
    }
}
