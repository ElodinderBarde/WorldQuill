package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;

import java.util.List;

/** Persistence of what publishing created per building stamp. */
public interface PublicationLinkGateway {

    List<PublicationLink> findByMap(long mapId);

    PublicationLink save(PublicationLink link);

    void delete(PublicationLink link);
}
