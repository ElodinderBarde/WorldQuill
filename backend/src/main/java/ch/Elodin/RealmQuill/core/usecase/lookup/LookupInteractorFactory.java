package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;

import org.springframework.stereotype.Component;

@Component
public class LookupInteractorFactory {

    private final EntityGatewayCatalog gatewayCatalog;
    private final RandomSelector randomSelector;

    public LookupInteractorFactory(EntityGatewayCatalog gatewayCatalog, RandomSelector randomSelector) {
        this.gatewayCatalog = gatewayCatalog;
        this.randomSelector = randomSelector;
    }

    public <T, ID> LookupInteractor<T, ID> forType(Class<T> entityType) {
        return new LookupInteractor<>(gatewayCatalog.gatewayFor(entityType), randomSelector);
    }
}
