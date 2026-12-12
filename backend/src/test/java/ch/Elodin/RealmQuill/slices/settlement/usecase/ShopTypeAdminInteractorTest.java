package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.AdminShopTypeDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogNameRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogShopType;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.JobPositionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeAdminCatalogDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Admin of shop types and global positions: admin only, unique names, no delete of a used shop type or position. */
class ShopTypeAdminInteractorTest {

    private static final long TAVERN = 1;
    private static final long SHIPPING = 2;
    private static final long HERB_HOUSE = 3;
    private static final long HOST = 10;
    private static final long GUARD = 11;
    private static final long UNKNOWN = 99;

    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final ShopTypeAdminGateway gateway = mock(ShopTypeAdminGateway.class);
    private final ShopTypeAdminInteractor interactor = new ShopTypeAdminInteractor(gateway, new AdminAccess(currentUser, () -> true));

    @BeforeEach
    void setUp() {
        when(currentUser.currentUser()).thenReturn(user(RoleEnum.ADMIN));
        // "Schiffahrt " with a trailing space: such rows exist in the real data.
        when(gateway.shopTypes()).thenReturn(List.of(
                new CatalogShopType(TAVERN, "Taverne", List.of(HOST, GUARD)),
                new CatalogShopType(SHIPPING, "Schiffahrt ", List.of()),
                new CatalogShopType(HERB_HOUSE, "Kräuterhaus", List.of())));
        when(gateway.jobPositions()).thenReturn(List.of(new JobPositionDTO(HOST, "Wirt"), new JobPositionDTO(GUARD, "Wächter")));
        when(gateway.shopCountByType()).thenReturn(Map.of(TAVERN, 3));
        when(gateway.ruleCountByType()).thenReturn(Map.of(TAVERN, 1, HERB_HOUSE, 2));
        when(gateway.deleteUnusedShopType(anyLong())).thenReturn(true);
        when(gateway.deleteUnassignedJobPosition(anyLong())).thenReturn(true);
    }

    @Test
    void notAdmin_isRefusedAndChangesNothing() {
        when(currentUser.currentUser()).thenReturn(user(RoleEnum.TESTER));

        assertThatThrownBy(interactor::catalog).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.createShopType(new CatalogNameRequest("Bank"))).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.deleteJobPosition(HOST)).isInstanceOf(ForbiddenException.class);
        assertThatThrownBy(() -> interactor.linkPosition(SHIPPING, HOST)).isInstanceOf(ForbiddenException.class);
        verify(gateway, never()).createShopType(anyString());
        verify(gateway, never()).deleteUnassignedJobPosition(anyLong());
        verify(gateway, never()).linkPosition(anyLong(), anyLong());
    }

    @Test
    void catalog_sortedByGermanNameWithCounts() {
        final ShopTypeAdminCatalogDTO catalog = interactor.catalog();

        assertThat(catalog.shopTypes()).extracting(AdminShopTypeDTO::name).containsExactly("Kräuterhaus", "Schiffahrt ", "Taverne");
        assertThat(catalog.shopTypes().get(2)).isEqualTo(new AdminShopTypeDTO(TAVERN, "Taverne", List.of(HOST, GUARD), 3, 1));
        assertThat(catalog.shopTypes().get(1).shopCount()).isZero();
        assertThat(catalog.positions()).extracting(JobPositionDTO::name).containsExactly("Wächter", "Wirt");
    }

    @Test
    void createShopType_stripsTheName() {
        interactor.createShopType(new CatalogNameRequest("  Bank "));

        verify(gateway).createShopType("Bank");
    }

    @Test
    void createShopType_refusesDuplicatesIgnoringCaseAccentsAndSpaces() {
        assertThatThrownBy(() -> interactor.createShopType(new CatalogNameRequest("schiffahrt")))
                .isInstanceOf(ConflictException.class).hasMessageContaining("«Schiffahrt»");
        assertThatThrownBy(() -> interactor.createShopType(new CatalogNameRequest("KRAUTERHAUS")))
                .isInstanceOf(ConflictException.class);
        verify(gateway, never()).createShopType(anyString());
    }

    @Test
    void createShopType_refusesEmptyAndTooLongNames() {
        assertThatThrownBy(() -> interactor.createShopType(new CatalogNameRequest("   "))).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> interactor.createShopType(null)).isInstanceOf(IllegalArgumentException.class);
        final String tooLong = "x".repeat(ShopTypeAdminInteractor.MAX_SHOP_TYPE_NAME_LENGTH + 1);
        assertThatThrownBy(() -> interactor.createShopType(new CatalogNameRequest(tooLong)))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void renameShopType_ownNameMayChangeOtherNameIsRefused() {
        interactor.renameShopType(SHIPPING, new CatalogNameRequest("Schifffahrt"));
        interactor.renameShopType(SHIPPING, new CatalogNameRequest("Schiffahrt"));

        verify(gateway).renameShopType(SHIPPING, "Schifffahrt");
        verify(gateway).renameShopType(SHIPPING, "Schiffahrt");
        assertThatThrownBy(() -> interactor.renameShopType(SHIPPING, new CatalogNameRequest("taverne")))
                .isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> interactor.renameShopType(UNKNOWN, new CatalogNameRequest("Hafen")))
                .isInstanceOf(NotFoundException.class);
    }

    @Test
    void deleteShopType_usedByShopsAndRules_isRefusedWithTheCounts() {
        assertThatThrownBy(() -> interactor.deleteShopType(TAVERN))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("«Taverne»")
                .hasMessageContaining("3 Läden und 1 Siedlungsregel");
        assertThatThrownBy(() -> interactor.deleteShopType(HERB_HOUSE))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("2 Siedlungsregeln")
                .hasMessageNotContaining("Läden");
        verify(gateway, never()).deleteUnusedShopType(anyLong());
    }

    @Test
    void deleteShopType_unused_deletes() {
        interactor.deleteShopType(SHIPPING);

        verify(gateway).deleteUnusedShopType(SHIPPING);
    }

    @Test
    void deleteShopType_usedInTheMeantime_isRefused() {
        when(gateway.deleteUnusedShopType(SHIPPING)).thenReturn(false);

        assertThatThrownBy(() -> interactor.deleteShopType(SHIPPING)).isInstanceOf(ConflictException.class);
    }

    @Test
    void jobPositions_createRenameDelete() {
        interactor.createJobPosition(new CatalogNameRequest(" Koch "));
        interactor.renameJobPosition(HOST, new CatalogNameRequest("Gastwirt"));
        interactor.deleteJobPosition(GUARD);

        verify(gateway).createJobPosition("Koch");
        verify(gateway).renameJobPosition(HOST, "Gastwirt");
        verify(gateway).deleteUnassignedJobPosition(GUARD);
        assertThatThrownBy(() -> interactor.createJobPosition(new CatalogNameRequest("wachter")))
                .isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> interactor.deleteJobPosition(UNKNOWN)).isInstanceOf(NotFoundException.class);
    }

    @Test
    void deleteJobPosition_assignedToNpcs_isRefusedWithTheCount() {
        when(gateway.assignmentCount(HOST)).thenReturn(4L);

        assertThatThrownBy(() -> interactor.deleteJobPosition(HOST))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("«Wirt»")
                .hasMessageContaining("4 NPCs");
        verify(gateway, never()).deleteUnassignedJobPosition(anyLong());
    }

    @Test
    void deleteJobPosition_assignedInTheMeantime_isRefused() {
        when(gateway.deleteUnassignedJobPosition(GUARD)).thenReturn(false);

        assertThatThrownBy(() -> interactor.deleteJobPosition(GUARD)).isInstanceOf(ConflictException.class);
    }

    @Test
    void links_checkBothSides() {
        interactor.linkPosition(SHIPPING, HOST);
        interactor.unlinkPosition(TAVERN, GUARD);

        verify(gateway).linkPosition(SHIPPING, HOST);
        verify(gateway).unlinkPosition(TAVERN, GUARD);
        assertThatThrownBy(() -> interactor.linkPosition(SHIPPING, UNKNOWN)).isInstanceOf(NotFoundException.class);
        assertThatThrownBy(() -> interactor.linkPosition(UNKNOWN, HOST)).isInstanceOf(NotFoundException.class);
    }

    private static AppUser user(RoleEnum role) {
        final AppUser user = new AppUser();
        user.setId(1L);
        user.setUsername("admin");
        user.setRole(role);
        return user;
    }
}
