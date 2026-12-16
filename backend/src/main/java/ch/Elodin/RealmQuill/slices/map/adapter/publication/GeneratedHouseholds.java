package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.family.entity.RelationType;
import ch.Elodin.RealmQuill.slices.family.usecase.FamilyTreeInteractor;
import ch.Elodin.RealmQuill.slices.family.usecase.model.GeneratedRelative;
import ch.Elodin.RealmQuill.slices.map.usecase.Households;
import ch.Elodin.RealmQuill.slices.map.usecase.model.DayPlace;
import ch.Elodin.RealmQuill.slices.map.usecase.model.HouseholdRole;
import ch.Elodin.RealmQuill.slices.npc.adapter.mapper.NpcDraftMapper;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.RaceAges;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcDayRoutineInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGateway;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcGeneratorInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.NpcWriteInteractor;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.ClassGeneration;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcDayLocationRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWriteDTO;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.NpcProfile;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopCustomer;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import jakarta.persistence.EntityManager;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Inhabitants of a published map: generated NPCs (same generator as the NPC generator page), relatives through the
 * family tree, day routine through the NPC slice, regulars and travellers as customers of a shop (shop_relations).
 * Runs inside the transaction of the publication job.
 */
public class GeneratedHouseholds implements Households {

    static final String REGULAR = "Stammgast";
    static final String TRAVELLER = "Reisender";

    private final NpcGeneratorInteractor generator;
    private final NpcDraftMapper draftMapper;
    private final NpcWriteInteractor writer;
    private final FamilyTreeInteractor family;
    private final NpcDayRoutineInteractor routines;
    private final NpcGateway npcs;
    private final EntityGatewayCatalog catalog;
    private final JdbcTemplate jdbc;
    private final EntityManager entityManager;
    // The customer roles are global rows of V68; their ids do not change while the application runs.
    private final Map<String, Integer> customerRoleIds = new ConcurrentHashMap<>();

    public GeneratedHouseholds(NpcGeneratorInteractor generator, NpcDraftMapper draftMapper, NpcWriteInteractor writer,
                               FamilyTreeInteractor family, NpcDayRoutineInteractor routines, NpcGateway npcs,
                               EntityGatewayCatalog catalog, JdbcTemplate jdbc, EntityManager entityManager) {
        this.generator = generator;
        this.draftMapper = draftMapper;
        this.writer = writer;
        this.family = family;
        this.routines = routines;
        this.npcs = npcs;
        this.catalog = catalog;
        this.jdbc = jdbc;
        this.entityManager = entityManager;
    }

    /** Plain SQL: loading whole NPCs would join many tables; the NPCs hired in this transaction are flushed first. */
    @Override
    public List<Resident> staffWithoutHome(Collection<Integer> shopIds) {
        if (shopIds.isEmpty()) {
            return List.of();
        }
        entityManager.flush();
        return jdbc.query("""
                        SELECT n.id AS npc_id, r.shop_ID AS shop_id FROM npc n
                        JOIN shop_relations r ON r.shop_relations_ID = n.shop_relations_id
                        WHERE r.shop_employee_ID IS NOT NULL AND n.home_location_id IS NULL AND r.shop_ID IN (%s)
                        ORDER BY n.id""".formatted(placeholders(shopIds)),
                (row, index) -> new Resident(row.getInt("npc_id"), row.getInt("shop_id")), shopIds.toArray());
    }

    @Override
    public SettledHousehold settle(HouseholdOrder order, Long worldId, long placeId, String note) {
        final Location place = place(placeId);
        final Npc existingHead = order.headNpcId() == null ? null : npcs.getById(order.headNpcId());
        final NpcWriteDTO headDraft = existingHead != null ? sourceOf(existingHead)
                : newHead(worldId, note, order.relatives().contains(HouseholdRole.CHILD));
        final List<GeneratedRelative> relatives = family.previewRelatives(headDraft,
                order.relatives().stream().map(GeneratedHouseholds::relationOf).toList(), ClassGeneration.SOMETIMES);
        final List<NpcWriteDTO> drafts = new ArrayList<>();
        if (existingHead == null) {
            drafts.add(headDraft);
        }
        relatives.forEach(relative -> drafts.add(draftOf(relative.relative(), worldId, note)));
        final List<Npc> saved = writer.createNpcs(drafts);
        saved.forEach(npc -> npc.setFromGenerator(true));
        final Npc head = existingHead != null ? existingHead : saved.get(0);
        final List<Npc> savedRelatives = existingHead != null ? saved : saved.subList(1, saved.size());
        for (int index = 0; index < savedRelatives.size(); ++index) {
            family.link(head, savedRelatives.get(index), relatives.get(index).role());
        }
        final List<Npc> members = Stream.concat(Stream.of(head), savedRelatives.stream()).toList();
        members.forEach(member -> {
            member.setHomeLocation(place);
            if (member.getLocation() == null) {
                member.setLocation(place);
            }
        });
        return new SettledHousehold(familyName(head), members.stream().map(Npc::getNpc_ID).toList());
    }

    @Override
    public void moveIn(List<Integer> npcIds, int homeMarkerId) {
        final MapMarker marker = catalog.<MapMarker, Integer>gatewayFor(MapMarker.class).getById(homeMarkerId);
        npcIds.forEach(id -> npcs.getById(id).setHomeMarker(marker));
    }

    @Override
    public int travellersIn(Collection<Integer> shopIds) {
        if (shopIds.isEmpty()) {
            return 0;
        }
        entityManager.flush();
        final List<Object> arguments = new ArrayList<>(shopIds);
        arguments.add(0, TRAVELLER);
        final Integer count = jdbc.queryForObject("""
                SELECT COUNT(*) FROM npc n
                JOIN shop_relations r ON r.shop_relations_ID = n.shop_relations_id
                JOIN shop_customer c ON c.shop_customer_ID = r.shop_customer_ID
                WHERE c.position = ? AND r.shop_ID IN (%s)""".formatted(placeholders(shopIds)), Integer.class, arguments.toArray());
        return count == null ? 0 : count;
    }

    @Override
    public List<Integer> newTravellers(List<Integer> lodgingShopIds, Long worldId, long placeId, String note) {
        final Location place = place(placeId);
        final List<NpcProfile> profiles = generator.generateAll(lodgingShopIds.stream().map(shop -> new NpcWriteDTO()).toList(), Set.of());
        final int travellerRole = customerRole(TRAVELLER);
        final List<NpcWriteDTO> drafts = new ArrayList<>();
        for (int index = 0; index < profiles.size(); ++index) {
            final NpcWriteDTO draft = draftOf(profiles.get(index), worldId, note);
            draft.setShopId(lodgingShopIds.get(index));
            draft.setShopCustomerRole(travellerRole);
            drafts.add(draft);
        }
        final List<Npc> saved = writer.createNpcs(drafts);
        saved.forEach(npc -> {
            npc.setFromGenerator(true);
            npc.setLocation(place);
        });
        return saved.stream().map(Npc::getNpc_ID).toList();
    }

    @Override
    public void planDay(int npcId, long placeId, Map<TimeOfDay, DayPlace> places) {
        places.forEach((time, place) -> {
            final boolean withTarget = place.shopId() != null || place.markerId() != null;
            routines.set(npcId, time, new NpcDayLocationRequest(withTarget ? null : Math.toIntExact(placeId), place.shopId(),
                    place.markerId(), null, place.activity()));
        });
    }

    @Override
    public void becomeRegular(int npcId, int shopId) {
        final Npc npc = npcs.getById(npcId);
        if (npc.getShop_relations_ID() != null) {
            return;
        }
        final ShopRelations relation = new ShopRelations();
        relation.setShop(catalog.<Shop, Integer>gatewayFor(Shop.class).getById(shopId));
        relation.setShopCustomerRole(catalog.<ShopCustomer, Integer>gatewayFor(ShopCustomer.class).getById(customerRole(REGULAR)));
        npc.setShop_relations_ID(catalog.<ShopRelations, Integer>gatewayFor(ShopRelations.class).save(relation));
    }

    /**
     * A generated adult: a child as head would get no partner. With children the head is at least two adult ages
     * old, because RelativeAgeRule allows children up to (age of the head - adult age); else they are all babies.
     */
    private NpcWriteDTO newHead(Long worldId, String note, boolean withChildren) {
        final NpcProfile profile = generator.generateAll(List.of(new NpcWriteDTO()), Set.of(), ClassGeneration.SOMETIMES).get(0);
        final NpcWriteDTO draft = draftOf(profile, worldId, note);
        final RaceAges ages = RaceAges.of(profile.npc().getRace());
        final int minimumAge = withChildren ? Math.min(2 * ages.adultAge(), ages.maxAge()) : ages.adultAge();
        if (draft.getNpc_age() == null || draft.getNpc_age() < minimumAge) {
            draft.setNpc_age(minimumAge);
        }
        return draft;
    }

    private NpcWriteDTO draftOf(NpcProfile profile, Long worldId, String note) {
        final NpcWriteDTO draft = draftMapper.toDraft(profile);
        draft.setCampaignId(worldId == null ? null : Math.toIntExact(worldId));
        draft.setNotes(note);
        return draft;
    }

    /** Race, name and age of a saved NPC: the relatives get its race and last name. */
    private static NpcWriteDTO sourceOf(Npc npc) {
        final NpcWriteDTO source = new NpcWriteDTO();
        source.setRaceId(npc.getRace() == null ? null : npc.getRace().getId());
        source.setFirstnameId(npc.getFirstname() == null ? null : npc.getFirstname().getId());
        source.setLastnameId(npc.getLastname() == null ? null : npc.getLastname().getId());
        source.setNpc_age(npc.getNpc_age());
        return source;
    }

    private static String familyName(Npc head) {
        if (head.getLastname() != null && head.getLastname().getLastname() != null) {
            return head.getLastname().getLastname();
        }
        return head.getFirstname() != null && head.getFirstname().getFirstname() != null
                ? head.getFirstname().getFirstname() : "NPC " + head.getNpc_ID();
    }

    private static RelationType relationOf(HouseholdRole role) {
        return switch (role) {
            case PARTNER -> RelationType.PARTNER;
            case CHILD -> RelationType.CHILD;
            case PARENT -> RelationType.PARENT;
        };
    }

    private Location place(long placeId) {
        return catalog.<Location, Integer>findById(Location.class, Math.toIntExact(placeId))
                .orElseThrow(() -> new IllegalArgumentException("Ortschaft nicht gefunden: " + placeId));
    }

    private int customerRole(String name) {
        return customerRoleIds.computeIfAbsent(name, key -> jdbc.queryForList(
                        "SELECT shop_customer_ID FROM shop_customer WHERE position = ? ORDER BY shop_customer_ID", Integer.class, key)
                .stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("Die Kundenrolle «" + key + "» fehlt (Migration V68).")));
    }

    private static String placeholders(Collection<Integer> ids) {
        return ids.stream().map(id -> "?").collect(Collectors.joining(", "));
    }
}
