package ch.Elodin.RealmQuill.core.usecase.gateway;

import java.util.Optional;
import java.util.function.Consumer;

/**
 * Gives access to the gateway of any persisted entity type.
 * Use cases that work with many lookup tables (NPC generator, NPC editor) need only this one dependency.
 */
public interface EntityGatewayCatalog {

    <T, ID> EntityGateway<T, ID> gatewayFor(Class<T> entityType);

    /** Sets the referenced entity when the id is present and the entity exists. */
    default <T, ID> void resolveAndSet(ID id, Class<T> entityType, Consumer<T> setter) {
        if (id != null) {
            this.<T, ID>gatewayFor(entityType).findById(id).ifPresent(setter);
        }
    }

    default <T, ID> Optional<T> findById(Class<T> entityType, ID id) {
        return this.<T, ID>gatewayFor(entityType).findById(id);
    }
}
