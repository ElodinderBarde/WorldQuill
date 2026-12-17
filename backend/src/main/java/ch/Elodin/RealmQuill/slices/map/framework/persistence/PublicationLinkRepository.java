package ch.Elodin.RealmQuill.slices.map.framework.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PublicationLinkRepository extends JpaRepository<PublicationLink, Long> {

    List<PublicationLink> findByMapId(Long mapId);

    List<PublicationLink> findByShopId(Integer shopId);
}
