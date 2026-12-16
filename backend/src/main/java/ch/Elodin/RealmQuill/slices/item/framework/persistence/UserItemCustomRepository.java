package ch.Elodin.RealmQuill.slices.item.framework.persistence;

import ch.Elodin.RealmQuill.slices.item.entity.UserItemCustom;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserItemCustomRepository extends JpaRepository<UserItemCustom, Long> {

    Optional<UserItemCustom> findByItemId(int itemId);
}
