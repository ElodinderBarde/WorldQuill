package ch.Elodin.RealmQuill.core.adapter.persistence;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.model.request.PageQuery;
import ch.Elodin.RealmQuill.core.usecase.model.response.PageResult;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/** Implements {@link EntityGateway} with a Spring Data repository. Slice gateways extend this class. */
public class JpaEntityGateway<T, ID> implements EntityGateway<T, ID> {

    private final JpaRepository<T, ID> repository;
    private final String entityName;

    public JpaEntityGateway(JpaRepository<T, ID> repository, Class<T> entityType) {
        this.repository = repository;
        this.entityName = entityType.getSimpleName();
    }

    @Override
    public List<T> findAll() {
        return repository.findAll();
    }

    @Override
    public Optional<T> findById(ID id) {
        return repository.findById(id);
    }

    @Override
    public T save(T entity) {
        return repository.save(entity);
    }

    @Override
    public void delete(T entity) {
        repository.delete(entity);
    }

    @Override
    public void deleteById(ID id) {
        repository.deleteById(id);
    }

    @Override
    public String entityName() {
        return entityName;
    }

    /** Translates the framework-free page request of the use case into Spring Data. */
    protected static Pageable pageable(PageQuery query, Sort sort) {
        return PageRequest.of(query.page(), query.size(), sort);
    }

    protected static <E> PageResult<E> toPageResult(Page<E> page) {
        return new PageResult<>(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements());
    }
}
