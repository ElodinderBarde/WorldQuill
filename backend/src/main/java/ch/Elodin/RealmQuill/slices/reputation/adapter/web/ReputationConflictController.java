package ch.Elodin.RealmQuill.slices.reputation.adapter.web;

import ch.Elodin.RealmQuill.core.adapter.web.LookupController;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupInteractorFactory;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflictKey;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reputation-conflicts")
public class ReputationConflictController extends LookupController<ReputationConflict, ReputationConflictKey> {

    public ReputationConflictController(LookupInteractorFactory lookups) {
        super(lookups.forType(ReputationConflict.class));
    }
}
