package ch.Elodin.RealmQuill.slices.monster.framework.persistence;

import ch.Elodin.RealmQuill.slices.monster.entity.OwnSourceBook;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OwnSourceBookRepository extends JpaRepository<OwnSourceBook, Long> {

    List<OwnSourceBook> findAllByOrderByNameAsc();

    Optional<OwnSourceBook> findByName(String name);
}
