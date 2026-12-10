package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import ch.Elodin.RealmQuill.slices.admin.entity.UserActivity;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

import java.util.Map;

/** Statistics of one user: role and the count per activity (every activity, 0 when none). */
public record UserStatisticsDTO(long userId, String username, RoleEnum role, Map<UserActivity, Long> counts) {
}
