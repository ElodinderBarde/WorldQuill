package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.DayPlace;
import ch.Elodin.RealmQuill.slices.map.usecase.model.HouseholdRole;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;

import java.util.Collection;
import java.util.List;
import java.util.Map;

/** Port: the inhabitants of a published map (generated NPCs, family tree, day routine, regulars of shops). */
public interface Households {

    /** Employee of a shop without home. */
    record Resident(int npcId, int shopId) {
    }

    /** headNpcId: an employee as head of the household, or null for a new generated head. */
    record HouseholdOrder(Integer headNpcId, List<HouseholdRole> relatives) {
    }

    /** The saved household: the family name and the NPC ids, the head first. */
    record SettledHousehold(String familyName, List<Integer> memberIds) {
    }

    /** Employees of these shops who have no home yet, in the order of their ids. */
    List<Resident> staffWithoutHome(Collection<Integer> shopIds);

    /**
     * Saves the household: the head (generated when the order has none) and its generated relatives with the
     * family name of the head, linked in the family tree. All members live in the place. note: origin for the notes.
     */
    SettledHousehold settle(HouseholdOrder order, Long worldId, long placeId, String note);

    /** The NPCs live in the house of this marker (home marker of the NPC page). */
    void moveIn(List<Integer> npcIds, int homeMarkerId);

    /** Number of travellers (customer role "Reisender") in these shops. */
    int travellersIn(Collection<Integer> shopIds);

    /** One generated traveller per entry, a guest of that shop; returns the NPC ids in the same order. */
    List<Integer> newTravellers(List<Integer> lodgingShopIds, Long worldId, long placeId, String note);

    /** Sets the day routine; a time without entry stays as it is. A place without target lies in the place. */
    void planDay(int npcId, long placeId, Map<TimeOfDay, DayPlace> places);

    /** The NPC becomes a regular of the shop, unless it already works in or visits a shop. */
    void becomeRegular(int npcId, int shopId);
}
