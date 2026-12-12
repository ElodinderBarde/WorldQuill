package ch.Elodin.RealmQuill.slices.shop.adapter.persistence;

import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;
import ch.Elodin.RealmQuill.slices.shop.framework.persistence.ShopEmployeeRepository;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopPositionGateway;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Component
public class JpaShopPositionGateway implements ShopPositionGateway {

    private final ShopEmployeeRepository repository;

    public JpaShopPositionGateway(ShopEmployeeRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<ShopEmployee> findVisibleTo(long ownerId) {
        return repository.findVisibleTo(ownerId);
    }

    @Override
    public Optional<ShopEmployee> findById(int id) {
        return repository.findById(id);
    }

    @Override
    public ShopEmployee save(ShopEmployee position) {
        return repository.save(position);
    }

    @Override
    public long countAssignments(int id) {
        return repository.countAssignments(id);
    }

    @Override
    @Transactional
    public boolean deleteUnassigned(int id) {
        return repository.deleteUnassigned(id) > 0;
    }
}
