package ch.Elodin.RealmQuill.slices.shop.framework.persistence;

import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ShopRelationsRepository extends JpaRepository<ShopRelations, Integer> {
}
