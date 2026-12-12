package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.ExpectedVersion;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.Stats;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcBasicsRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcHomeRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcPlaceRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWorkplaceRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.StatsDTO;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopCustomer;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopPositionAccess;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;
import java.util.stream.IntStream;

/** Changes single values of an existing NPC (NPC page): lookup values, free values, stats, place and workplace. */
@Service
public class NpcEditInteractor {

    // Ability scores of D&D 5e.
    static final int MIN_ABILITY_SCORE = 1;
    static final int MAX_ABILITY_SCORE = 30;
    private static final String NPC = "NPC";

    private final NpcGateway npcGateway;
    private final StatsGateway statsGateway;
    private final EntityGatewayCatalog catalog;
    private final ShopPositionAccess positions;

    public NpcEditInteractor(NpcGateway npcGateway, StatsGateway statsGateway, EntityGatewayCatalog catalog,
                             ShopPositionAccess positions) {
        this.npcGateway = npcGateway;
        this.statsGateway = statsGateway;
        this.catalog = catalog;
        this.positions = positions;
    }

    @Transactional
    public void assignAttribute(int npcId, ExpectedVersion expected, NpcAttribute attribute, Integer valueId) {
        final Npc npc = loadNpc(npcId, expected);
        if (valueId == null && attribute.isRequired()) {
            throw new IllegalArgumentException("Dieser Wert ist Pflicht und kann nicht geleert werden.");
        }
        final NpcGateway.NameKey nameBefore = nameKey(npc);
        attribute.assign(npc, valueId, catalog);
        requireFreeName(npc, nameBefore);
        keepClassAndSubclassConsistent(npc, attribute);
        npcGateway.save(npc);
    }

    @Transactional
    public void updateBasics(int npcId, ExpectedVersion expected, NpcBasicsRequest request) {
        if (request.age() != null && request.age() < 0) {
            throw new IllegalArgumentException("Das Alter darf nicht negativ sein.");
        }
        final Npc npc = loadNpc(npcId, expected);
        npc.setNpc_age(request.age());
        npc.setSymbol(request.symbol());
        npc.setClan(request.clanId() == null ? null : existing(Clan.class, request.clanId(), "Clan"));
        npc.setClan_position(blankToNull(request.clanPosition()));
        npcGateway.save(npc);
    }

    @Transactional
    public void updateStats(int npcId, StatsDTO scores) {
        IntStream.of(scores.getStrength(), scores.getDexterity(), scores.getConstitution(), scores.getIntelligence(),
                scores.getWisdom(), scores.getCharisma()).forEach(NpcEditInteractor::requireAbilityScore);
        final Npc npc = npcGateway.getById(npcId);
        final Stats stats = statsGateway.findByNpc(npc).orElseGet(() -> {
            final Stats created = new Stats();
            created.setNpc(npc);
            return created;
        });
        stats.setStrength(scores.getStrength());
        stats.setDexterity(scores.getDexterity());
        stats.setConstitution(scores.getConstitution());
        stats.setIntelligence(scores.getIntelligence());
        stats.setWisdom(scores.getWisdom());
        stats.setCharisma(scores.getCharisma());
        statsGateway.save(stats);
    }

    /**
     * Place and workplace. A shop relation that only this NPC uses is changed in place; a shared one (old data) stays
     * for the other NPCs and this NPC gets its own.
     */
    @Transactional
    public void updatePlace(int npcId, ExpectedVersion expected, NpcPlaceRequest request) {
        requireAtMostOneRole(request.employeeRoleId(), request.customerRoleId());
        final Npc npc = loadNpc(npcId, expected);
        npc.setLocation(request.locationId() == null ? null : existing(Location.class, request.locationId(), "Ort"));
        applyWorkplace(npc, request.shopId(), request.employeeRoleId(), request.customerRoleId());
    }

    /** Shop and role from the shop page; the place of the NPC stays. A role needs a shop and the other way round. */
    @Transactional
    public void updateWorkplace(int npcId, ExpectedVersion expected, NpcWorkplaceRequest request) {
        requireAtMostOneRole(request.employeeRoleId(), request.customerRoleId());
        final boolean hasRole = request.employeeRoleId() != null || request.customerRoleId() != null;
        if (hasRole != (request.shopId() != null)) {
            throw new IllegalArgumentException("Shop und Rolle gehören zusammen.");
        }
        applyWorkplace(loadNpc(npcId, expected), request.shopId(), request.employeeRoleId(), request.customerRoleId());
    }

    /** Home and optionally a marker on the map of the home; null location removes both. */
    @Transactional
    public void updateHome(int npcId, ExpectedVersion expected, NpcHomeRequest request) {
        if (request.locationId() == null && request.markerId() != null) {
            throw new IllegalArgumentException("Ein Marker braucht einen Wohnort.");
        }
        final Npc npc = loadNpc(npcId, expected);
        final Location home = request.locationId() == null ? null : existing(Location.class, request.locationId(), "Wohnort");
        final MapMarker marker = request.markerId() == null ? null : existing(MapMarker.class, request.markerId(), "Marker");
        if (marker != null && (marker.getLocation() == null || marker.getLocation().getId() != home.getId())) {
            throw new IllegalArgumentException("Der Marker liegt nicht auf der Karte des Wohnorts.");
        }
        npc.setHomeLocation(home);
        npc.setHomeMarker(marker);
        npcGateway.save(npc);
    }

    private static void requireAtMostOneRole(Integer employeeRoleId, Integer customerRoleId) {
        if (employeeRoleId != null && customerRoleId != null) {
            throw new IllegalArgumentException("Ein NPC ist im Shop entweder Mitarbeiter oder Kunde.");
        }
    }

    private void applyWorkplace(Npc npc, Integer shopId, Integer employeeRoleId, Integer customerRoleId) {
        final ShopRelations current = npc.getShop_relations_ID();
        final boolean ownRelation = current != null && npcGateway.countByShopRelationId(current.getId()) <= 1;
        if (shopId == null && employeeRoleId == null && customerRoleId == null) {
            npc.setShop_relations_ID(null);
            npcGateway.save(npc);
            if (ownRelation) {
                relations().delete(current);
            }
            return;
        }
        final ShopRelations relation = ownRelation ? current : new ShopRelations();
        relation.setShop(shopId == null ? null : existing(Shop.class, shopId, "Shop"));
        relation.setShopEmployeeRole(employeeRoleId == null ? null : positions.requireAssignable(employeeRoleId));
        relation.setShopCustomerRole(customerRoleId == null ? null
                : existing(ShopCustomer.class, customerRoleId, "Kundenrolle"));
        npc.setShop_relations_ID(relations().save(relation));
        npcGateway.save(npc);
    }

    /** A subclass belongs to one class: a new class clears a foreign subclass, a new subclass sets its class. */
    private static void keepClassAndSubclassConsistent(Npc npc, NpcAttribute changed) {
        final Subclass subclass = npc.getSubclass();
        if (subclass == null || subclass.getNpcClass() == null) {
            return;
        }
        final boolean sameClass = npc.getNpcClass() != null
                && npc.getNpcClass().getId() == subclass.getNpcClass().getId();
        if (sameClass) {
            return;
        }
        if (changed == NpcAttribute.SUBCLASS) {
            npc.setNpcClass(subclass.getNpcClass());
        } else if (changed == NpcAttribute.CLASS) {
            npc.setSubclass(null);
        }
    }

    /** The database allows each name pair once per user; a clear message instead of a constraint error. */
    private void requireFreeName(Npc npc, NpcGateway.NameKey before) {
        final NpcGateway.NameKey after = nameKey(npc);
        if (after != null && !Objects.equals(after, before) && npcGateway.findUsedNames().contains(after)) {
            throw new IllegalArgumentException("Ein NPC mit dem Namen " + npc.displayName() + " existiert bereits.");
        }
    }

    private static NpcGateway.NameKey nameKey(Npc npc) {
        if (npc.getFirstname() == null || npc.getLastname() == null) {
            return null;
        }
        return new NpcGateway.NameKey(npc.getFirstname().getId(), npc.getLastname().getId());
    }

    private static void requireAbilityScore(int score) {
        if (score < MIN_ABILITY_SCORE || score > MAX_ABILITY_SCORE) {
            throw new IllegalArgumentException("Attributwerte liegen zwischen " + MIN_ABILITY_SCORE + " und "
                    + MAX_ABILITY_SCORE + ".");
        }
    }

    /** Loads the NPC in the running transaction, so the check and the change see the same version. */
    private Npc loadNpc(int npcId, ExpectedVersion expected) {
        final Npc npc = npcGateway.getById(npcId);
        expected.verify(NPC, npcId, npc.getVersion());
        return npc;
    }

    private <T> T existing(Class<T> type, int id, String what) {
        return catalog.<T, Integer>findById(type, id)
                .orElseThrow(() -> new IllegalArgumentException(what + " nicht gefunden: " + id));
    }

    private EntityGateway<ShopRelations, Integer> relations() {
        return catalog.gatewayFor(ShopRelations.class);
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }
}
