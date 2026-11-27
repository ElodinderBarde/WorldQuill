package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/npc-classes")
public class NpcClassController extends LookupController<NpcClass, Integer> {

    public NpcClassController(LookupInteractorFactory lookups) {
        super(lookups.forType(NpcClass.class));
    }
}
