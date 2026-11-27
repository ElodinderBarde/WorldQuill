package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcFilterRequest;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;

import org.springframework.stereotype.Component;

import java.util.function.Function;

/** Rules of the NPC list filter. An empty filter value matches every NPC. */
@Component
public class NpcFilterMatcher {

    // The frontend sends this value to search for NPCs without class.
    private static final String NO_CLASS = "__NONE__";

    public boolean matches(Npc npc, NpcFilterRequest filter) {
        return matchesSearch(npc, filter.getSearch())
                && matchesText(nameOf(npc.getRace(), Race::getRacename), filter.getRace())
                && matchesClass(npc, filter.getNpcClass())
                && matchesText(nameOf(npc.getSubclass(), Subclass::getSubclassname), filter.getSubclass())
                && matchesText(nameOf(npc.getClan(), Clan::getClan), filter.getClan())
                && matchesText(npc.getClan_position(), filter.getClanPosition())
                && matchesFlag(filter.getHasPicture(), npc.getPicture() != null)
                && matchesFlag(filter.getHasShop(), npc.getShop_relations_ID() != null)
                && matchesSymbol(npc, filter.getSymbol())
                && matchesLocation(npc, filter.getLocationId())
                && matchesCampaign(npc, filter.getCampaignId());
    }

    private boolean matchesSearch(Npc npc, String search) {
        if (isEmpty(search)) {
            return true;
        }
        final String needle = search.toLowerCase();
        return (npc.getFirstname() != null && npc.getFirstname().getFirstname().toLowerCase().contains(needle))
                || (npc.getLastname() != null && npc.getLastname().getLastname().toLowerCase().contains(needle));
    }

    private boolean matchesClass(Npc npc, String filterClass) {
        if (NO_CLASS.equals(filterClass)) {
            return npc.getNpcClass() == null;
        }
        return isEmpty(filterClass)
                || (npc.getNpcClass() != null && npc.getNpcClass().getClassname().equalsIgnoreCase(filterClass));
    }

    private boolean matchesSymbol(Npc npc, String symbol) {
        return isEmpty(symbol) || (npc.getSymbol() != null && npc.getSymbol().toString().equalsIgnoreCase(symbol));
    }

    private boolean matchesLocation(Npc npc, Integer locationId) {
        if (locationId == null) {
            return true;
        }
        final ShopRelations relations = npc.getShop_relations_ID();
        return relations != null
                && relations.getShop() != null
                && relations.getShop().getLocation() != null
                && relations.getShop().getLocation().getId() == locationId;
    }

    private boolean matchesCampaign(Npc npc, Integer campaignId) {
        return campaignId == null || (npc.getCampaign() != null && npc.getCampaign().getId() == campaignId);
    }

    private boolean matchesFlag(Boolean expected, boolean actual) {
        return expected == null || expected == actual;
    }

    private boolean matchesText(String value, String filter) {
        return isEmpty(filter) || (value != null && value.equalsIgnoreCase(filter));
    }

    private <T> String nameOf(T value, Function<T, String> name) {
        return value != null ? name.apply(value) : null;
    }

    private boolean isEmpty(String text) {
        return text == null || text.isEmpty();
    }
}
