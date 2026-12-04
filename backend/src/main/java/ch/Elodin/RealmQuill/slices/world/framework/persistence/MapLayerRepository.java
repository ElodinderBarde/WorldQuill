package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.MapLayer;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MapLayerRepository extends JpaRepository<MapLayer, Integer> {

    List<MapLayer> findAllByOrderByNameAsc();

    Optional<MapLayer> findByName(String name);
}
