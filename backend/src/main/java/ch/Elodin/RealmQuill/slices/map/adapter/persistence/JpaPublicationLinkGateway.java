package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.entity.PublicationLink;
import ch.Elodin.RealmQuill.slices.map.framework.persistence.PublicationLinkRepository;
import ch.Elodin.RealmQuill.slices.map.usecase.PublicationLinkGateway;

import java.util.List;

public class JpaPublicationLinkGateway implements PublicationLinkGateway {

    private final PublicationLinkRepository links;

    public JpaPublicationLinkGateway(PublicationLinkRepository links) {
        this.links = links;
    }

    @Override
    public List<PublicationLink> findByMap(long mapId) {
        return links.findByMapId(mapId);
    }

    @Override
    public List<PublicationLink> findByShop(int shopId) {
        return links.findByShopId(shopId);
    }

    @Override
    public PublicationLink save(PublicationLink link) {
        return links.save(link);
    }

    @Override
    public void delete(PublicationLink link) {
        links.delete(link);
    }
}
