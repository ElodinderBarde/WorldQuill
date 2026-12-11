package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Component;

import java.util.Objects;
import java.util.function.Function;

/**
 * Finds the location of a settlement (city, village, other place or battlemap) of a campaign;
 * a key "CITY:4" names it in a choice.
 */
@Component
public class SettlementLocator {

    private static final String SEPARATOR = ":";

    private final LocationGateway locationGateway;

    public SettlementLocator(LocationGateway locationGateway) {
        this.locationGateway = locationGateway;
    }

    /** null for CAMPAIGN or no type (= without settlement). */
    public Location locate(int campaignId, WorldNodeType type, Integer settlementId) {
        if (type == null || type == WorldNodeType.CAMPAIGN) {
            return null;
        }
        final Function<Location, Integer> idOf = switch (type) {
            case CITY -> location -> location.getCity() == null ? null : location.getCity().getId();
            case VILLAGE -> location -> location.getVillage() == null ? null : location.getVillage().getId();
            case SITE -> location -> location.getSite() == null ? null : location.getSite().getId();
            case BATTLEMAP -> location -> location.getBattlemap() == null ? null : location.getBattlemap().getId();
            default -> throw new IllegalArgumentException(
                    "Ein Eintrag gehoert in eine Stadt, ein Dorf, einen anderen Ort oder eine Battlemap.");
        };
        return locationGateway.findByCampaignId(campaignId).stream()
                .filter(location -> Objects.equals(idOf.apply(location), settlementId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Ortschaft nicht in dieser Welt gefunden."));
    }

    /** Location for a key from keyOf(); "" = without settlement. */
    public Location locate(int campaignId, String key) {
        if (key == null || key.isBlank()) {
            return null;
        }
        final String[] parts = key.split(SEPARATOR);
        if (parts.length != 2) {
            throw new IllegalArgumentException("Unbekannte Ortschaft: " + key);
        }
        return locate(campaignId, WorldNodeType.valueOf(parts[0]), Integer.valueOf(parts[1]));
    }

    public static String keyOf(Location location) {
        if (location == null) {
            return "";
        }
        if (location.getCity() != null) {
            return keyOf(WorldNodeType.CITY, location.getCity().getId());
        }
        if (location.getVillage() != null) {
            return keyOf(WorldNodeType.VILLAGE, location.getVillage().getId());
        }
        if (location.getSite() != null) {
            return keyOf(WorldNodeType.SITE, location.getSite().getId());
        }
        return keyOf(WorldNodeType.BATTLEMAP, location.getBattlemap().getId());
    }

    public static String keyOf(WorldNodeType type, Integer id) {
        return type + SEPARATOR + id;
    }
}
