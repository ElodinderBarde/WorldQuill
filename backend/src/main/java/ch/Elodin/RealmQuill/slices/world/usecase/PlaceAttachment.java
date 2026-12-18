package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Where a battlemap or a sub-place belongs (location.parent_location_id).
 * A battlemap is part of a city, village or other place, or stands without parent in a faction.
 * A sub-place (Weiler, Einsiedelei, Mine, Wegkreuzung) belongs to a city, a village or a sub-place of the first level
 * (rules: {@link PlaceNesting}), or stands alone in a faction.
 * Faction: a place with parent keeps the faction of its parent. Decision: copied, not derived at read time. The shop
 * filter, the NPC lists, the settlement rules, the notice board and the map places read location.faction_id directly
 * in SQL and JPQL; every faction change runs through assignFaction, which passes the faction down to all places below.
 * The World tree shows a place with parent only under its parent, so its own faction column is not shown there.
 */
@Component
public class PlaceAttachment {

    private final LocationGateway locationGateway;

    public PlaceAttachment(LocationGateway locationGateway) {
        this.locationGateway = locationGateway;
    }

    /** The battlemap becomes part of the parent and takes its faction. */
    public void attach(Location battlemap, Location parent) {
        if (battlemap.getBattlemap() == null) {
            throw new IllegalArgumentException("Nur eine Battlemap gehoert zu einer Ortschaft.");
        }
        if (parent == null || parent.getBattlemap() != null) {
            throw new IllegalArgumentException("Eine Battlemap gehoert zu einer Stadt, einem Dorf oder einem anderen Ort.");
        }
        battlemap.setParentLocation(parent);
        battlemap.setFaction(parent.getFaction());
    }

    /** The battlemap stands alone in the faction (null = without faction). */
    public void detach(Location battlemap, Faction faction) {
        battlemap.setParentLocation(null);
        battlemap.setFaction(faction);
    }

    /**
     * The sub-place belongs to the parent and takes its faction, with every place below it. Checks the rules of
     * PlaceNesting first. Saves the changed places.
     */
    public void attachSubPlace(int campaignId, Location subPlace, Location parent) {
        PlaceNesting.requireAllowed(subPlace, parent, locationGateway.findByCampaignId(campaignId));
        subPlace.setParentLocation(parent);
        assignFaction(campaignId, subPlace, parent.getFaction());
    }

    /** The sub-place stands alone in the faction (null = without faction). Saves the changed places. */
    public void detachSubPlace(int campaignId, Location subPlace, Faction faction) {
        PlaceNesting.requireDetachable(subPlace, locationGateway.findByCampaignId(campaignId));
        subPlace.setParentLocation(null);
        assignFaction(campaignId, subPlace, faction);
    }

    /** New faction of a place; the battlemaps and sub-places below it follow. Saves all of them. */
    public void assignFaction(int campaignId, Location place, Faction faction) {
        place.setFaction(faction);
        locationGateway.save(place);
        for (Location below : descendantsOf(campaignId, place)) {
            below.setFaction(faction);
            locationGateway.save(below);
        }
    }

    /** Battlemaps whose parent is the place. */
    public List<Location> battlemapsOf(int campaignId, Location place) {
        return childrenOf(campaignId, place).stream().filter(location -> location.getBattlemap() != null).toList();
    }

    /** Sub-places (sites) whose parent is the place. */
    public List<Location> subPlacesOf(int campaignId, Location place) {
        return PlaceNesting.subPlacesOf(place, locationGateway.findByCampaignId(campaignId));
    }

    /** Battlemaps and sub-places whose parent is the place. */
    public List<Location> childrenOf(int campaignId, Location place) {
        return childrenOf(locationGateway.findByCampaignId(campaignId), place);
    }

    /** Every place below the place (children, their children ...), without the place itself. */
    List<Location> descendantsOf(int campaignId, Location place) {
        final List<Location> locations = locationGateway.findByCampaignId(campaignId);
        final List<Location> result = new ArrayList<>();
        List<Location> level = childrenOf(locations, place);
        // Two levels of sub-places plus battlemaps: three steps; the bound protects against a cycle in old data.
        for (int step = 0; step <= PlaceNesting.MAX_DEPTH && !level.isEmpty(); ++step) {
            final List<Location> next = new ArrayList<>();
            for (Location child : level) {
                if (child.getId() != place.getId() && result.stream().noneMatch(seen -> seen.getId() == child.getId())) {
                    result.add(child);
                    next.addAll(childrenOf(locations, child));
                }
            }
            level = next;
        }
        return result;
    }

    private static List<Location> childrenOf(List<Location> locations, Location place) {
        return locations.stream()
                .filter(location -> location.getParentLocation() != null
                        && location.getParentLocation().getId() == place.getId())
                .toList();
    }
}
