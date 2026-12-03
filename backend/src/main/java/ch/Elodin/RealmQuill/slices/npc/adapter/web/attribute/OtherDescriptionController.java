package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.OtherDescription;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/other-descriptions")
public class OtherDescriptionController extends SharedListController<OtherDescription, Integer> {

    public OtherDescriptionController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(OtherDescription.class));
    }
}
