package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/**
 * One settlement, other place or battlemap. Exactly one of cityName, villageName, siteName and battlemapName is set.
 * factionId and factionName are null for a place without faction (the selection groups by faction).
 * cityId, villageId, siteId, battlemapId: id of the part that is set; the World tree uses them to find the location
 * of a node. parentLocationId, parentName: place that a battlemap belongs to (null = none).
 * siteType: type of a site (SiteType name: HAMLET, HERMITAGE, MINE, CROSSROADS) or null.
 */
public record LocationDTO(int locationId, String cityName, String villageName, String questlocation, String locationMap,
                          String siteName, Integer factionId, String factionName,
                          Integer cityId, Integer villageId, Integer siteId,
                          String battlemapName, Integer battlemapId, Integer parentLocationId, String parentName,
                          String siteType) {
}
