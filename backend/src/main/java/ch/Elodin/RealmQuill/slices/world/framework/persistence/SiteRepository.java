package ch.Elodin.RealmQuill.slices.world.framework.persistence;

import ch.Elodin.RealmQuill.slices.world.entity.Site;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SiteRepository extends JpaRepository<Site, Integer> {
}



