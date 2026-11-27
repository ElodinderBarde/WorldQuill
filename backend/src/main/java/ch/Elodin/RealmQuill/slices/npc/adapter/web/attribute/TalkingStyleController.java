package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.TalkingStyle;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/talking-styles")
public class TalkingStyleController extends LookupController<TalkingStyle, Integer> {

    public TalkingStyleController(LookupInteractorFactory lookups) {
        super(lookups.forType(TalkingStyle.class));
    }
}
