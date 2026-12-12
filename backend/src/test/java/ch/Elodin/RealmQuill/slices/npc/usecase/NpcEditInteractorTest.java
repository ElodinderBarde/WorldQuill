package ch.Elodin.RealmQuill.slices.npc.usecase;

import ch.Elodin.RealmQuill.core.usecase.ExpectedVersion;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.VersionConflictException;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Firstname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Lastname;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcBasicsRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcHomeRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcPlaceRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.request.NpcWorkplaceRequest;
import ch.Elodin.RealmQuill.slices.npc.usecase.model.response.StatsDTO;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopRelations;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopPositionAccess;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NpcEditInteractorTest {

    private static final int NPC_ID = 7;
    private static final int RELATION_ID = 3;
    private static final int SHOP_ID = 11;
    private static final int ROLE_ID = 2;
    private static final int FOREIGN_ROLE_ID = 12;
    private static final int LOCATION_ID = 5;
    private static final int OTHER_LOCATION_ID = 6;
    private static final int MARKER_ID = 40;
    private static final int FIGHTER_ID = 1;
    private static final int WIZARD_ID = 2;
    private static final int SUBCLASS_ID = 9;
    private static final int OTHER_FIRSTNAME_ID = 21;
    private static final int LASTNAME_ID = 30;
    private static final int TOO_HIGH_SCORE = 31;
    private static final int SCORE = 10;
    private static final int AGE = 40;
    private static final long OLD_VERSION = 3L;
    private static final long CURRENT_VERSION = 4L;

    private NpcGateway npcGateway;
    private EntityGatewayCatalog catalog;
    private EntityGateway<ShopRelations, Integer> relations;
    private ShopPositionAccess positions;
    private NpcEditInteractor interactor;
    private Npc npc;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setUp() {
        npcGateway = mock(NpcGateway.class);
        catalog = mock(EntityGatewayCatalog.class);
        relations = mock(EntityGateway.class);
        when(catalog.<ShopRelations, Integer>gatewayFor(ShopRelations.class)).thenReturn(relations);
        when(relations.save(any())).thenAnswer(call -> call.getArgument(0));
        positions = mock(ShopPositionAccess.class);
        interactor = new NpcEditInteractor(npcGateway, mock(StatsGateway.class), catalog, positions);
        npc = new Npc();
        npc.setNpc_ID(NPC_ID);
        when(npcGateway.getById(NPC_ID)).thenReturn(npc);
    }

    @Test
    void requiredAttributeCannotBeCleared() {
        assertThrows(IllegalArgumentException.class, () -> interactor.assignAttribute(NPC_ID, ExpectedVersion.NONE, NpcAttribute.RACE, null));
        verify(npcGateway, never()).save(any());
    }

    @Test
    void subclassBringsItsClass() {
        final NpcClass wizard = npcClass(WIZARD_ID);
        npc.setNpcClass(npcClass(FIGHTER_ID));
        final Subclass subclass = new Subclass();
        subclass.setId(SUBCLASS_ID);
        subclass.setNpcClass(wizard);
        when(catalog.<Subclass, Integer>findById(Subclass.class, SUBCLASS_ID)).thenReturn(Optional.of(subclass));

        interactor.assignAttribute(NPC_ID, ExpectedVersion.NONE, NpcAttribute.SUBCLASS, SUBCLASS_ID);

        assertSame(wizard, npc.getNpcClass());
    }

    @Test
    void newClassClearsForeignSubclass() {
        final Subclass subclass = new Subclass();
        subclass.setNpcClass(npcClass(FIGHTER_ID));
        npc.setSubclass(subclass);
        when(catalog.<NpcClass, Integer>findById(NpcClass.class, WIZARD_ID)).thenReturn(Optional.of(npcClass(WIZARD_ID)));

        interactor.assignAttribute(NPC_ID, ExpectedVersion.NONE, NpcAttribute.CLASS, WIZARD_ID);

        assertNull(npc.getSubclass());
    }

    @Test
    void nameOfAnotherNpcIsRejected() {
        npc.setFirstname(firstname(1));
        npc.setLastname(lastname());
        when(catalog.<Firstname, Integer>findById(Firstname.class, OTHER_FIRSTNAME_ID))
                .thenReturn(Optional.of(firstname(OTHER_FIRSTNAME_ID)));
        when(npcGateway.findUsedNames()).thenReturn(Set.of(new NpcGateway.NameKey(OTHER_FIRSTNAME_ID, LASTNAME_ID)));

        assertThrows(IllegalArgumentException.class,
                () -> interactor.assignAttribute(NPC_ID, ExpectedVersion.NONE, NpcAttribute.FIRSTNAME, OTHER_FIRSTNAME_ID));
    }

    @Test
    void ownShopRelationIsChangedInPlace() {
        final ShopRelations own = relation();
        npc.setShop_relations_ID(own);
        when(npcGateway.countByShopRelationId(RELATION_ID)).thenReturn(1L);
        stubPlace();

        interactor.updatePlace(NPC_ID, ExpectedVersion.NONE, new NpcPlaceRequest(LOCATION_ID, SHOP_ID, ROLE_ID, null));

        assertSame(own, npc.getShop_relations_ID());
        assertEquals(SHOP_ID, own.getShop().getShopId());
        assertEquals(LOCATION_ID, npc.getLocation().getId());
    }

    @Test
    void sharedShopRelationStaysForTheOtherNpcs() {
        final ShopRelations shared = relation();
        npc.setShop_relations_ID(shared);
        when(npcGateway.countByShopRelationId(RELATION_ID)).thenReturn(2L);
        stubPlace();

        interactor.updatePlace(NPC_ID, ExpectedVersion.NONE, new NpcPlaceRequest(null, SHOP_ID, ROLE_ID, null));

        assertNotSame(shared, npc.getShop_relations_ID());
        assertNull(shared.getShop());
        assertNull(npc.getLocation());
    }

    @Test
    void withoutWorkplaceTheOwnRelationIsDeleted() {
        final ShopRelations own = relation();
        npc.setShop_relations_ID(own);
        when(npcGateway.countByShopRelationId(RELATION_ID)).thenReturn(1L);

        interactor.updatePlace(NPC_ID, ExpectedVersion.NONE, new NpcPlaceRequest(null, null, null, null));

        assertNull(npc.getShop_relations_ID());
        final ArgumentCaptor<ShopRelations> deleted = ArgumentCaptor.forClass(ShopRelations.class);
        verify(relations).delete(deleted.capture());
        assertSame(own, deleted.getValue());
    }

    @Test
    void employeeAndCustomerAtOnceIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> interactor.updatePlace(NPC_ID, ExpectedVersion.NONE, new NpcPlaceRequest(null, SHOP_ID, ROLE_ID, ROLE_ID)));
    }

    @Test
    void workplaceFromTheShopKeepsThePlace() {
        final Location home = new Location();
        home.setId(LOCATION_ID);
        npc.setLocation(home);
        stubPlace();

        interactor.updateWorkplace(NPC_ID, ExpectedVersion.NONE, new NpcWorkplaceRequest(SHOP_ID, ROLE_ID, null));

        assertSame(home, npc.getLocation());
        assertEquals(SHOP_ID, npc.getShop_relations_ID().getShop().getShopId());
        verify(npcGateway).save(npc);
    }

    @Test
    void workplaceWithThePositionOfAnotherUserIsRefusedAndSavesNothing() {
        stubPlace();
        when(positions.requireAssignable(FOREIGN_ROLE_ID)).thenThrow(new ForbiddenException("fremd"));

        assertThrows(ForbiddenException.class,
                () -> interactor.updateWorkplace(NPC_ID, ExpectedVersion.NONE, new NpcWorkplaceRequest(SHOP_ID, FOREIGN_ROLE_ID, null)));

        verify(npcGateway, never()).save(any());
    }

    @Test
    void workplaceNeedsShopAndRoleTogether() {
        assertThrows(IllegalArgumentException.class,
                () -> interactor.updateWorkplace(NPC_ID, ExpectedVersion.NONE, new NpcWorkplaceRequest(SHOP_ID, null, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.updateWorkplace(NPC_ID, ExpectedVersion.NONE, new NpcWorkplaceRequest(null, ROLE_ID, null)));
        assertThrows(IllegalArgumentException.class,
                () -> interactor.updateWorkplace(NPC_ID, ExpectedVersion.NONE, new NpcWorkplaceRequest(SHOP_ID, ROLE_ID, ROLE_ID)));
    }

    @Test
    void leavingTheShopDeletesTheOwnRelation() {
        final ShopRelations own = relation();
        npc.setShop_relations_ID(own);
        when(npcGateway.countByShopRelationId(RELATION_ID)).thenReturn(1L);

        interactor.updateWorkplace(NPC_ID, ExpectedVersion.NONE, new NpcWorkplaceRequest(null, null, null));

        assertNull(npc.getShop_relations_ID());
        verify(relations).delete(own);
    }

    @Test
    void homeWithMarkerOnItsMap() {
        final Location home = location(LOCATION_ID);
        final MapMarker marker = marker(home);
        when(catalog.<Location, Integer>findById(Location.class, LOCATION_ID)).thenReturn(Optional.of(home));
        when(catalog.<MapMarker, Integer>findById(MapMarker.class, MARKER_ID)).thenReturn(Optional.of(marker));

        interactor.updateHome(NPC_ID, ExpectedVersion.NONE, new NpcHomeRequest(LOCATION_ID, MARKER_ID));

        assertSame(home, npc.getHomeLocation());
        assertSame(marker, npc.getHomeMarker());
    }

    @Test
    void homeMarkerOfAnotherMapOrWithoutHomeIsRejected() {
        when(catalog.<Location, Integer>findById(Location.class, LOCATION_ID)).thenReturn(Optional.of(location(LOCATION_ID)));
        when(catalog.<MapMarker, Integer>findById(MapMarker.class, MARKER_ID)).thenReturn(Optional.of(marker(location(OTHER_LOCATION_ID))));

        assertThrows(IllegalArgumentException.class, () -> interactor.updateHome(NPC_ID, ExpectedVersion.NONE, new NpcHomeRequest(LOCATION_ID, MARKER_ID)));
        assertThrows(IllegalArgumentException.class, () -> interactor.updateHome(NPC_ID, ExpectedVersion.NONE, new NpcHomeRequest(null, MARKER_ID)));
    }

    @Test
    void withoutHomeTheMarkerIsRemovedToo() {
        npc.setHomeLocation(location(LOCATION_ID));
        npc.setHomeMarker(marker(npc.getHomeLocation()));

        interactor.updateHome(NPC_ID, ExpectedVersion.NONE, new NpcHomeRequest(null, null));

        assertNull(npc.getHomeLocation());
        assertNull(npc.getHomeMarker());
    }

    private static Location location(int id) {
        final Location location = new Location();
        location.setId(id);
        return location;
    }

    private static MapMarker marker(Location map) {
        final MapMarker marker = new MapMarker();
        marker.setId(MARKER_ID);
        marker.setLocation(map);
        return marker;
    }

    @Test
    void abilityScoreOutsideTheRangeIsRejected() {
        final StatsDTO scores = new StatsDTO(TOO_HIGH_SCORE, SCORE, SCORE, SCORE, SCORE, SCORE);
        assertThrows(IllegalArgumentException.class, () -> interactor.updateStats(NPC_ID, scores));
    }

    private void stubPlace() {
        final Shop shop = new Shop();
        shop.setShopId(SHOP_ID);
        final Location location = new Location();
        location.setId(LOCATION_ID);
        when(catalog.<Shop, Integer>findById(Shop.class, SHOP_ID)).thenReturn(Optional.of(shop));
        when(positions.requireAssignable(ROLE_ID)).thenReturn(new ShopEmployee());
        when(catalog.<Location, Integer>findById(Location.class, LOCATION_ID)).thenReturn(Optional.of(location));
    }

    @Test
    void oldVersionRefusesTheChangeAndSavesNothing() {
        npc.setVersion(CURRENT_VERSION);

        final VersionConflictException conflict = assertThrows(VersionConflictException.class,
                () -> interactor.updateBasics(NPC_ID, ExpectedVersion.of(OLD_VERSION),
                        new NpcBasicsRequest(AGE, null, null, null)));

        assertEquals(CURRENT_VERSION, conflict.getCurrentVersion());
        verify(npcGateway, never()).save(any());
    }

    @Test
    void currentVersionAllowsTheChange() {
        npc.setVersion(CURRENT_VERSION);

        interactor.updateBasics(NPC_ID, ExpectedVersion.of(CURRENT_VERSION), new NpcBasicsRequest(AGE, null, null, null));

        assertEquals(AGE, npc.getNpc_age());
        verify(npcGateway).save(npc);
    }

    private static ShopRelations relation() {
        final ShopRelations relation = new ShopRelations();
        relation.setId(RELATION_ID);
        return relation;
    }

    private static NpcClass npcClass(int id) {
        final NpcClass npcClass = new NpcClass();
        npcClass.setId(id);
        return npcClass;
    }

    private static Firstname firstname(int id) {
        final Firstname firstname = new Firstname();
        firstname.setId(id);
        return firstname;
    }

    private static Lastname lastname() {
        final Lastname lastname = new Lastname();
        lastname.setId(LASTNAME_ID);
        return lastname;
    }
}
