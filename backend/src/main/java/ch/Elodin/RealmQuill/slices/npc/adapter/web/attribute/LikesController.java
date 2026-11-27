package ch.Elodin.RealmQuill.slices.npc.adapter.web.attribute;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Likes;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/Likes")
public class LikesController extends LookupController<Likes, Integer> {

    public LikesController(LookupInteractorFactory lookups) {
        super(lookups.forType(Likes.class));
    }
}
