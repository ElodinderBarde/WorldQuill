package ch.Elodin.RealmQuill.slices.item.framework.persistence;

import ch.Elodin.RealmQuill.slices.item.entity.UserItemPrice;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserItemPriceRepository extends JpaRepository<UserItemPrice, Long> {

    Optional<UserItemPrice> findByItemId(int itemId);
}
