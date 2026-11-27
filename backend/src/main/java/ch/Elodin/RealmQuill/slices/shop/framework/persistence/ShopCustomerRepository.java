package ch.Elodin.RealmQuill.slices.shop.framework.persistence;

import ch.Elodin.RealmQuill.slices.shop.entity.ShopCustomer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ShopCustomerRepository extends JpaRepository<ShopCustomer, Integer> {
}
