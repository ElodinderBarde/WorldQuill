package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

/** User in the admin list. Without email: the admin tools do not need it. template: the template account (start data). */
public record AdminUserDTO(Long id, String username, RoleEnum role, boolean sharedListsBlocked, boolean template,
                           boolean readOnly) {

    public static AdminUserDTO of(AppUser user, boolean template) {
        return new AdminUserDTO(user.getId(), user.getUsername(), user.getRole(), user.isSharedListsBlocked(), template,
                user.isReadOnly());
    }
}
