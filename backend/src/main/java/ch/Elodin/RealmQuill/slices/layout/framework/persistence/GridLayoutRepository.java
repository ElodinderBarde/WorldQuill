package ch.Elodin.RealmQuill.slices.layout.framework.persistence;

import ch.Elodin.RealmQuill.slices.layout.entity.GridLayout;
import ch.Elodin.RealmQuill.slices.layout.entity.LayoutPage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// The tenant filter (owner_id) restricts the query to the current user.
public interface GridLayoutRepository extends JpaRepository<GridLayout, Long> {

    Optional<GridLayout> findByPage(LayoutPage page);
}
