package ch.Elodin.RealmQuill.slices.reputation.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reputations")
public class ReputationController extends LookupController<Reputation, Integer> {

    public ReputationController(LookupInteractorFactory lookups) {
        super(lookups.forType(Reputation.class));
    }
}
