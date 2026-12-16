package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

/** readOnly: the account may only read (demo account of the landing page). */
public record AdminUserRequest(RoleEnum role, boolean sharedListsBlocked, boolean readOnly) {
}
