package ch.Elodin.RealmQuill.core.adapter.persistence;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;

import org.springframework.context.ApplicationContext;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.support.Repositories;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Finds the Spring Data repository of an entity type, so no table needs its own gateway class. */
@Component
public class SpringDataEntityGatewayCatalog implements EntityGatewayCatalog {

    private final Repositories repositories;
    private final Map<Class<?>, EntityGateway<?, ?>> gateways = new ConcurrentHashMap<>();

    public SpringDataEntityGatewayCatalog(ApplicationContext applicationContext) {
        this.repositories = new Repositories(applicationContext);
    }

    @Override
    @SuppressWarnings("unchecked")
    public <T, ID> EntityGateway<T, ID> gatewayFor(Class<T> entityType) {
        return (EntityGateway<T, ID>) gateways.computeIfAbsent(entityType, this::createGateway);
    }

    @SuppressWarnings("unchecked")
    private <T> EntityGateway<T, Object> createGateway(Class<T> entityType) {
        final Object repository = repositories.getRepositoryFor(entityType)
                .orElseThrow(() -> new IllegalStateException("No repository for " + entityType.getName()));
        return new JpaEntityGateway<>((JpaRepository<T, Object>) repository, entityType);
    }
}
