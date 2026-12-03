package ch.Elodin.RealmQuill.slices.gallery.adapter.persistence;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.gallery.entity.ImageSubject;
import ch.Elodin.RealmQuill.slices.gallery.usecase.ImageSubjectCheck;
import ch.Elodin.RealmQuill.slices.monster.entity.Monster;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.sourceaccess.usecase.SourceAccessInteractor;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

/**
 * Loads the entity of an image through the gateway catalog. Shops, clans and places are restricted to the
 * current user by their owner column; a monster must come from a source book the user may see.
 */
public class CatalogImageSubjectCheck implements ImageSubjectCheck {

    private final EntityGatewayCatalog catalog;
    private final SourceAccessInteractor sourceAccess;

    public CatalogImageSubjectCheck(EntityGatewayCatalog catalog, SourceAccessInteractor sourceAccess) {
        this.catalog = catalog;
        this.sourceAccess = sourceAccess;
    }

    @Override
    public void requireVisible(ImageSubject subject, int subjectId) {
        switch (subject) {
            case MONSTER -> {
                final Monster monster = catalog.<Monster, Integer>gatewayFor(Monster.class).getById(subjectId);
                if (!sourceAccess.mayRead(monster.getSourceBook())) {
                    throw new NotFoundException("Monster", subjectId);
                }
            }
            case SHOP_INTERIOR -> catalog.<Shop, Integer>gatewayFor(Shop.class).getById(subjectId);
            case CLAN_CREST -> catalog.<Clan, Integer>gatewayFor(Clan.class).getById(subjectId);
            case LOCATION_MAP -> catalog.<Location, Integer>gatewayFor(Location.class).getById(subjectId);
            case WORLD_MAP -> catalog.<Campaign, Integer>gatewayFor(Campaign.class).getById(subjectId);
        }
    }
}
