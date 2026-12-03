package ch.Elodin.RealmQuill.core.usecase.lookup;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.random.RandomSelector;

import java.util.List;
import java.util.Optional;

/** Read, random pick, create and remove for a lookup table (hair colour, armor, shop type, ...). */
public class LookupInteractor<T, ID> {

    private final EntityGateway<T, ID> gateway;
    private final RandomSelector randomSelector;
    private final LookupWritePolicy writePolicy;

    public LookupInteractor(EntityGateway<T, ID> gateway, RandomSelector randomSelector, LookupWritePolicy writePolicy) {
        this.gateway = gateway;
        this.randomSelector = randomSelector;
        this.writePolicy = writePolicy;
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
        writePolicy.requireMayAdd();
        return gateway.save(entity);
    }

    /** An entry that a row still uses stays: the database refuses the delete (HTTP 409). */
    public void remove(ID id) {
        writePolicy.requireMayRemove();
        gateway.delete(gateway.getById(id));
    }
}
