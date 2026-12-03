package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.MapFilterGroup;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MapFilterGroupRepository extends JpaRepository<MapFilterGroup, Integer> {

    List<MapFilterGroup> findAllByOrderByNameAsc();

    Optional<MapFilterGroup> findByName(String name);
}
