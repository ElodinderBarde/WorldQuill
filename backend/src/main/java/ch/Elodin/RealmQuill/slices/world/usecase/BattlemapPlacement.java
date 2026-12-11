package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Where a battlemap belongs: part of a city, village or other place (its parent), or without parent in a faction.
 * A battlemap with parent keeps the faction of its parent, so that every list that groups places by faction
 * shows it next to its parent.
 */
@Component
public class BattlemapPlacement {

    private final LocationGateway locationGateway;

    public BattlemapPlacement(LocationGateway locationGateway) {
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

    /** New faction of a place; its battlemaps follow. Saves the place and the battlemaps. */
    public void assignFaction(int campaignId, Location place, Faction faction) {
        place.setFaction(faction);
        locationGateway.save(place);
        for (Location battlemap : battlemapsOf(campaignId, place)) {
            battlemap.setFaction(faction);
            locationGateway.save(battlemap);
        }
    }

    /** Battlemaps whose parent is the place. */
    public List<Location> battlemapsOf(int campaignId, Location place) {
        return locationGateway.findByCampaignId(campaignId).stream()
                .filter(location -> location.getParentLocation() != null
                        && location.getParentLocation().getId() == place.getId())
                .toList();
    }
}
