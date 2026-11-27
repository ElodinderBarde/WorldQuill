package ch.Elodin.RealmQuill.core.usecase.gateway;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;

import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;

/**
 * Persistence port of a use case for one entity type.
 * Slice gateways extend this interface and add their own queries.
 */
public interface EntityGateway<T, ID> {

    List<T> findAll();

    Optional<T> findById(ID id);

    T save(T entity);

    void delete(T entity);

    void deleteById(ID id);

    String entityName();

    default T getById(ID id) {
        return findById(id).orElseThrow(() -> new NotFoundException(entityName(), id));
    }

    /** Loads the entity, applies the change and saves it. */
    default T modify(ID id, Consumer<T> change) {
        final T entity = getById(id);
        change.accept(entity);
        return save(entity);
    }
}
