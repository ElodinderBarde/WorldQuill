package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.usecase.model.TemplateCopyDTO;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.admin.entity.FeatureFlag;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AccessDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserRequest;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.FeatureFlagDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.FeatureFlagRequest;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Feature flags, user administration and the block for the shared lists. */
class AdminInteractorsTest {

    private static final Instant NOW = Instant.parse("2026-12-03T12:00:00Z");

    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final AdminAccess adminAccess = new AdminAccess(currentUser, () -> true);
    private final FeatureFlagGateway flagGateway = mock(FeatureFlagGateway.class);
    private final AppUserGateway userGateway = mock(AppUserGateway.class);
    private final FeatureFlagInteractor featureFlags = new FeatureFlagInteractor(flagGateway, adminAccess, Clock.fixed(NOW, ZoneOffset.UTC));
    private final TemplateAccount templateAccount = mock(TemplateAccount.class);
    private final UserAdminInteractor users = new UserAdminInteractor(userGateway, adminAccess, templateAccount);
    private final SharedListAccess sharedLists = new SharedListAccess(adminAccess);

    private final AppUser admin = user(1L, "admin", RoleEnum.ADMIN);
    private final AppUser tester = user(2L, "tess", RoleEnum.TESTER);
    private final AppUser player = user(3L, "Bo", RoleEnum.USER);

    @BeforeEach
    void setUp() {
        when(flagGateway.findAll()).thenReturn(List.of(
                new FeatureFlag(Feature.ITEM_BOARD, true, false, RoleEnum.TESTER, NOW),
                new FeatureFlag(Feature.MONSTER_BOARD, false, true, null, NOW),
                new FeatureFlag(Feature.PAGE_LAYOUT_DRAFT, true, false, null, NOW)));
        when(flagGateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(userGateway.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void featureFlag_activeEveryoneAndGroup() {
        final FeatureFlag testers = new FeatureFlag(Feature.ITEM_BOARD, true, false, RoleEnum.TESTER, NOW);
        final FeatureFlag everyone = new FeatureFlag(Feature.ITEM_BOARD, true, true, null, NOW);
        final FeatureFlag off = new FeatureFlag(Feature.ITEM_BOARD, false, true, RoleEnum.USER, NOW);

        assertTrue(testers.isEnabledFor(RoleEnum.TESTER));
        assertTrue(testers.isEnabledFor(RoleEnum.ADMIN));
        assertFalse(testers.isEnabledFor(RoleEnum.USER));
        assertTrue(everyone.isEnabledFor(RoleEnum.USER));
        assertFalse(off.isEnabledFor(RoleEnum.ADMIN));
    }

    @Test
    void access_showsTheFunctionsOfTheRole() {
        when(currentUser.currentUser()).thenReturn(tester);
        assertEquals(new AccessDTO(RoleEnum.TESTER, false, Set.of(Feature.ITEM_BOARD), false), featureFlags.accessOfCurrentUser());

        when(currentUser.currentUser()).thenReturn(player);
        assertEquals(Set.of(), featureFlags.accessOfCurrentUser().features());

        when(currentUser.currentUser()).thenReturn(admin);
        assertEquals(Set.of(Feature.ITEM_BOARD, Feature.PAGE_LAYOUT_DRAFT), featureFlags.accessOfCurrentUser().features());
    }

    @Test
    void withoutLogin_theOperatorIsAdmin() {
        final FeatureFlagInteractor local = new FeatureFlagInteractor(flagGateway, new AdminAccess(currentUser, () -> false),
                Clock.fixed(NOW, ZoneOffset.UTC));
        when(currentUser.currentUser()).thenReturn(player);

        final AccessDTO access = local.accessOfCurrentUser();

        assertTrue(access.admin());
        assertEquals(RoleEnum.ADMIN, access.role());
    }

    @Test
    void updateFeature_onlyAdmin_andAdminGroupMeansNoGroup() {
        when(flagGateway.findByFeature(Feature.MONSTER_BOARD))
                .thenReturn(Optional.of(new FeatureFlag(Feature.MONSTER_BOARD, false, false, RoleEnum.TESTER, NOW)));

        when(currentUser.currentUser()).thenReturn(tester);
        assertThrows(ForbiddenException.class, () -> featureFlags.update(Feature.MONSTER_BOARD, new FeatureFlagRequest(true, false, null)));
        assertThrows(ForbiddenException.class, featureFlags::list);

        when(currentUser.currentUser()).thenReturn(admin);
        final FeatureFlagDTO changed = featureFlags.update(Feature.MONSTER_BOARD, new FeatureFlagRequest(true, false, RoleEnum.ADMIN));

        assertTrue(changed.active());
        assertNull(changed.roleGroup());
        assertEquals(3, featureFlags.list().size());
    }

    @Test
    void users_sortedByName_onlyForAdmin() {
        when(userGateway.findAll()).thenReturn(List.of(tester, admin, player));

        when(currentUser.currentUser()).thenReturn(player);
        assertThrows(ForbiddenException.class, users::list);

        when(currentUser.currentUser()).thenReturn(admin);
        assertEquals(List.of("admin", "Bo", "tess"), users.list().stream().map(AdminUserDTO::username).toList());
    }

    @Test
    void changeUser_setsRoleAndBlock() {
        when(currentUser.currentUser()).thenReturn(admin);
        when(userGateway.getById(3L)).thenReturn(player);

        final AdminUserDTO changed = users.change(3L, new AdminUserRequest(RoleEnum.TESTER, true, true));

        assertEquals(RoleEnum.TESTER, changed.role());
        assertTrue(changed.sharedListsBlocked());
        assertTrue(changed.readOnly());
    }

    @Test
    void changeUser_adminKeepsOwnRole_andRoleIsRequired() {
        when(currentUser.currentUser()).thenReturn(admin);

        assertThrows(ForbiddenException.class, () -> users.change(1L, new AdminUserRequest(RoleEnum.USER, false, false)));
        assertThrows(ForbiddenException.class, () -> users.change(1L, new AdminUserRequest(RoleEnum.ADMIN, false, true)));
        assertThrows(IllegalArgumentException.class, () -> users.change(3L, new AdminUserRequest(null, false, false)));
        verify(userGateway, never()).save(any());
    }

    @Test
    void theTemplateIsMarked_andItsCopyGoesOnlyIntoOtherAccounts() {
        final AppUser template = user(4L, "Vorlage", RoleEnum.USER);
        when(currentUser.currentUser()).thenReturn(admin);
        when(templateAccount.username()).thenReturn(Optional.of("vorlage"));
        when(userGateway.findAll()).thenReturn(List.of(template, player));
        when(userGateway.getById(3L)).thenReturn(player);
        when(userGateway.getById(4L)).thenReturn(template);
        when(templateAccount.copyTo(3L)).thenReturn(Optional.of(new TemplateCopyDTO(12, 2, 0)));

        assertEquals(List.of(false, true), users.list().stream().map(AdminUserDTO::template).toList());
        assertEquals(12, users.copyTemplate(3L).rows());
        assertThrows(IllegalArgumentException.class, () -> users.copyTemplate(4L));
    }

    @Test
    void templateCopy_needsATemplate_andAnAdmin() {
        when(currentUser.currentUser()).thenReturn(admin);
        when(templateAccount.username()).thenReturn(Optional.empty());
        assertThrows(IllegalArgumentException.class, () -> users.copyTemplate(3L));

        when(currentUser.currentUser()).thenReturn(player);
        assertThrows(ForbiddenException.class, () -> users.copyTemplate(3L));
    }

    @Test
    void sharedLists_blockedUserAddsNothing_onlyAdminRemoves() {
        player.setSharedListsBlocked(true);
        when(currentUser.currentUser()).thenReturn(player);
        assertThrows(ForbiddenException.class, sharedLists::requireMayAdd);
        assertThrows(ForbiddenException.class, sharedLists::requireMayRemove);

        when(currentUser.currentUser()).thenReturn(tester);
        sharedLists.requireMayAdd();
        assertThrows(ForbiddenException.class, sharedLists::requireMayRemove);

        when(currentUser.currentUser()).thenReturn(admin);
        sharedLists.requireMayRemove();
    }

    private static AppUser user(long id, String name, RoleEnum role) {
        final AppUser user = new AppUser();
        user.setId(id);
        user.setUsername(name);
        user.setRole(role);
        return user;
    }
}
