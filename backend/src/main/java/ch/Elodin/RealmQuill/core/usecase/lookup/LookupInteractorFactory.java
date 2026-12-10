package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.entity.SharedListEntry;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;

import org.springframework.stereotype.Component;

@Component
public class LookupInteractorFactory {

    private static final LookupWritePolicy ADD_ONLY = new AddOnlyLookupPolicy();

    private final EntityGatewayCatalog gatewayCatalog;
    private final RandomSelector randomSelector;
    private final LookupWritePolicy sharedListPolicy;
    private final SharedListVisibility sharedListVisibility;

    /**
     * @param sharedListPolicy     rule of the lists that all users share and fill (names, looks, talking styles ...)
     * @param sharedListVisibility creator and hiding of their entries
     */
    public LookupInteractorFactory(EntityGatewayCatalog gatewayCatalog, RandomSelector randomSelector,
                                   LookupWritePolicy sharedListPolicy, SharedListVisibility sharedListVisibility) {
        this.gatewayCatalog = gatewayCatalog;
        this.randomSelector = randomSelector;
        this.sharedListPolicy = sharedListPolicy;
        this.sharedListVisibility = sharedListVisibility;
    }

    public <T, ID> LookupInteractor<T, ID> forType(Class<T> entityType) {
        return new LookupInteractor<>(gatewayCatalog.gatewayFor(entityType), randomSelector, ADD_ONLY);
    }

    /** Shared list: an admin removes entries and blocks users who add unsuitable values. */
    public <T extends SharedListEntry> SharedListInteractor<T> forSharedList(Class<T> entityType) {
        return new SharedListInteractor<>(entityType, gatewayCatalog.gatewayFor(entityType), randomSelector,
                sharedListPolicy, sharedListVisibility);
    }
}
