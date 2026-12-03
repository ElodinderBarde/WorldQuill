package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/**
 * One settlement or other place. Exactly one of cityName, villageName and siteName is set.
 * factionId and factionName are null for a place without faction (the selection groups by faction).
 * cityId, villageId, siteId: id of the part that is set; the World tree uses them to find the location of a node.
 */
public record LocationDTO(int locationId, String cityName, String villageName, String questlocation, String locationMap,
                          String siteName, Integer factionId, String factionName,
                          Integer cityId, Integer villageId, Integer siteId) {
}
