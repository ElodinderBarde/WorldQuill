package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Personality;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/personalities")
public class PersonalityController extends LookupController<Personality, Integer> {

    public PersonalityController(LookupInteractorFactory lookups) {
        super(lookups.forType(Personality.class));
    }
}
