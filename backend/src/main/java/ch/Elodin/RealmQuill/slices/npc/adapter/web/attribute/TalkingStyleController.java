package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.SharedListController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.TalkingStyle;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/talking-styles")
public class TalkingStyleController extends SharedListController<TalkingStyle, Integer> {

    public TalkingStyleController(LookupInteractorFactory lookups) {
        super(lookups.forSharedList(TalkingStyle.class));
    }
}
