package ch.Elodin.RealmQuill.slices.item.framework.persistence;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface ItemRepository extends JpaRepository<Item, Integer> {
    @Query("SELECT DISTINCT i.sourceBook FROM Item i WHERE i.sourceBook IS NOT NULL")
    List<String> findDistinctSourceBooks();

    List<Item> findBySrdKeyIsNotNull();

    List<Item> findByOfficialRefIdIsNotNull();
}