package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.admin.entity.UserActivity;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.UserStatisticsDTO;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** Statistics of the testers: counts per user, every activity present. */
class UserStatisticsInteractorTest {

    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final AppUserGateway userGateway = mock(AppUserGateway.class);
    private final AppUser admin = user(1L, "admin", RoleEnum.ADMIN);
    private final AppUser tester = user(2L, "tess", RoleEnum.TESTER);
    private final UserActivityCounts counts = () -> Map.of(
            UserActivity.NPCS, Map.of(2L, 12L, 1L, 3L),
            UserActivity.NPCS_FROM_GENERATOR, Map.of(2L, 9L));
    private final UserStatisticsInteractor statistics =
            new UserStatisticsInteractor(userGateway, new AdminAccess(currentUser, () -> true), counts);

    @Test
    void countsPerUserWithZeroForMissingActivities() {
        when(currentUser.currentUser()).thenReturn(admin);
        when(userGateway.findAll()).thenReturn(List.of(tester, admin));

        final List<UserStatisticsDTO> rows = statistics.list();

        assertEquals(List.of("admin", "tess"), rows.stream().map(UserStatisticsDTO::username).toList());
        final UserStatisticsDTO tess = rows.get(1);
        assertEquals(RoleEnum.TESTER, tess.role());
        assertEquals(12L, tess.counts().get(UserActivity.NPCS));
        assertEquals(9L, tess.counts().get(UserActivity.NPCS_FROM_GENERATOR));
        assertEquals(0L, tess.counts().get(UserActivity.NOTES));
        assertEquals(UserActivity.values().length, tess.counts().size());
    }

    @Test
    void onlyAnAdminSeesTheStatistics() {
        when(currentUser.currentUser()).thenReturn(tester);

        assertThrows(ForbiddenException.class, statistics::list);
    }

    private static AppUser user(long id, String name, RoleEnum role) {
        final AppUser user = new AppUser();
        user.setId(id);
        user.setUsername(name);
        user.setRole(role);
        return user;
    }
}
