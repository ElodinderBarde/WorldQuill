package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;

import java.util.List;
import java.util.Optional;

/** Read, random pick and create for a lookup table (hair colour, armor, shop type, ...). */
public class LookupInteractor<T, ID> {

    private final EntityGateway<T, ID> gateway;
    private final RandomSelector randomSelector;

    public LookupInteractor(EntityGateway<T, ID> gateway, RandomSelector randomSelector) {
        this.gateway = gateway;
        this.randomSelector = randomSelector;
    }

    public List<T> getAll() {
        return gateway.findAll();
    }

    public Optional<T> findById(ID id) {
        return gateway.findById(id);
    }

    public Optional<T> findRandom() {
        return randomSelector.pickOne(gateway.findAll());
    }

    public T create(T entity) {
        return gateway.save(entity);
    }
}
