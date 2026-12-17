package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;

import java.util.List;

/** Persistence of what publishing created per building stamp. */
public interface PublicationLinkGateway {

    List<PublicationLink> findByMap(long mapId);

    /** Links of the building stamps that created or took over the shop (normally one). */
    List<PublicationLink> findByShop(int shopId);

    PublicationLink save(PublicationLink link);

    void delete(PublicationLink link);
}
