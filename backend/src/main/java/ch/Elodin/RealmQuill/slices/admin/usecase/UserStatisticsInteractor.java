package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.entity.UserActivity;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.UserStatisticsDTO;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;

import java.util.Arrays;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Admin tool: how much each user (tester) has created. Counts only; the admin sees no contents. */
public class UserStatisticsInteractor {

    private static final long NONE = 0L;

    private final AppUserGateway userGateway;
    private final AdminAccess adminAccess;
    private final UserActivityCounts activityCounts;

    public UserStatisticsInteractor(AppUserGateway userGateway, AdminAccess adminAccess, UserActivityCounts activityCounts) {
        this.userGateway = userGateway;
        this.adminAccess = adminAccess;
        this.activityCounts = activityCounts;
    }

    public List<UserStatisticsDTO> list() {
        adminAccess.requireAdmin();
        final Map<UserActivity, Map<Long, Long>> counts = activityCounts.countsPerUser();
        return userGateway.findAll().stream()
                .sorted(Comparator.comparing(AppUser::getUsername, String.CASE_INSENSITIVE_ORDER))
                .map(user -> new UserStatisticsDTO(user.getId(), user.getUsername(), user.getRole(), countsOf(user.getId(), counts)))
                .toList();
    }

    private static Map<UserActivity, Long> countsOf(long userId, Map<UserActivity, Map<Long, Long>> counts) {
        return Arrays.stream(UserActivity.values()).collect(Collectors.toMap(Function.identity(),
                activity -> counts.getOrDefault(activity, Map.of()).getOrDefault(userId, NONE),
                (first, second) -> first, () -> new EnumMap<>(UserActivity.class)));
    }
}
