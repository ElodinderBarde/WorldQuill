package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.OtherDescription;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/other-descriptions")
public class OtherDescriptionController extends LookupController<OtherDescription, Integer> {

    public OtherDescriptionController(LookupInteractorFactory lookups) {
        super(lookups.forType(OtherDescription.class));
    }
}
