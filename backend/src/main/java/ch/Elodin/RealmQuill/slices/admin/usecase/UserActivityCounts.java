package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.entity.UserActivity;

import java.util.Map;

/** Port: per activity the count per user id (users without rows are missing). Counts only, never contents. */
public interface UserActivityCounts {

    Map<UserActivity, Map<Long, Long>> countsPerUser();
}
