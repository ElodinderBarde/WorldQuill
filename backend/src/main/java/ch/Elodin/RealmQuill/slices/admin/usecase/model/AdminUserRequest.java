package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

public record AdminUserRequest(RoleEnum role, boolean sharedListsBlocked) {
}
