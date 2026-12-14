package ch.Elodin.RealmQuill.slices.settlement.entity;

import java.util.List;
import java.util.Locale;
import java.util.Set;

import static ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay.EVENING;
import static ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay.MORNING;
import static ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay.NIGHT;
import static ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay.NOON;

/**
 * Day routine of a shop type without own rule (list "Tagesablauf" of the settlement rules). The shop type name decides
 * the group: the first group with a key word in the name wins. In the evening the inhabitants go to taverns, not to
 * the town hall; travellers sleep in the shops that give lodging.
 */
public class DefaultDayRoutines {

    private record Group(List<String> keyWords, DayRoutineRule rule) {
    }

    private static final int LODGING_WEIGHT = 8;
    private static final int DINING_WEIGHT = 5;
    private static final int ENTERTAINMENT_WEIGHT = 4;
    private static final int WORSHIP_WEIGHT = 3;
    private static final int MARKET_WEIGHT = 3;
    private static final int OFFICE_WEIGHT = 1;
    private static final int CRAFT_WEIGHT = 1;

    // Key words in lower case, umlauts written as ae, oe, ue (see normalized).
    private static final List<Group> GROUPS = List.of(
            new Group(List.of("taverne", "gasthaus", "gasthof", "herberge", "schenke", "wirtshaus", "kneipe"),
                    new DayRoutineRule(Set.of(NOON, EVENING), Set.of(NOON, EVENING, NIGHT), LODGING_WEIGHT)),
            new Group(List.of("restaurant", "mensa", "brauerei"),
                    new DayRoutineRule(Set.of(MORNING, NOON, EVENING), Set.of(NOON, EVENING), DINING_WEIGHT)),
            new Group(List.of("theater", "spielhalle", "spielhaus", "freudenhaus", "badehaus", "arena"),
                    new DayRoutineRule(Set.of(NOON, EVENING), Set.of(EVENING), ENTERTAINMENT_WEIGHT)),
            new Group(List.of("kirche", "tempel", "schrein", "kapelle", "kloster", "friedhof"),
                    new DayRoutineRule(Set.of(MORNING, NOON, EVENING), Set.of(MORNING), WORSHIP_WEIGHT)),
            new Group(List.of("rathaus", "bank", "gericht", "amt", "botenhaus", "kaserne", "wache", "pfandleihe", "bibliothek",
                    "buecherei", "schul", "universitaet", "lehrtrakt", "lazarett", "krankenhaus", "clanhaus"),
                    new DayRoutineRule(Set.of(MORNING, NOON), Set.of(MORNING), OFFICE_WEIGHT)),
            new Group(List.of("markt", "baeckerei", "metzgerei", "lebensmittel", "gemischwaren", "gemischtwaren", "laden", "haendler",
                    "apotheke", "kraeuter", "juwelier", "parfuemerie"),
                    new DayRoutineRule(Set.of(MORNING, NOON), Set.of(MORNING, NOON), MARKET_WEIGHT)));

    /** Workshops and everything else: work in the day, a few customers at noon. */
    private static final DayRoutineRule CRAFT = new DayRoutineRule(Set.of(MORNING, NOON), Set.of(NOON), CRAFT_WEIGHT);

    public DayRoutineRule forShopType(String shopTypeName) {
        final String name = normalized(shopTypeName);
        return GROUPS.stream()
                .filter(group -> group.keyWords().stream().anyMatch(name::contains))
                .map(Group::rule)
                .findFirst()
                .orElse(CRAFT);
    }

    private static String normalized(String name) {
        return (name == null ? "" : name).toLowerCase(Locale.ROOT)
                .replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss");
    }
}
