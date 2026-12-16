package ch.Elodin.RealmQuill.slices.admin.usecase;

import ch.Elodin.RealmQuill.slices.admin.usecase.model.TemplateCopyDTO;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserDTO;
import ch.Elodin.RealmQuill.slices.admin.usecase.model.AdminUserRequest;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;

/** Admin tool: role of a user, the block for the shared lists and the copy of the template account. */
public class UserAdminInteractor {

    private final AppUserGateway userGateway;
    private final AdminAccess adminAccess;
    private final TemplateAccount templateAccount;

    public UserAdminInteractor(AppUserGateway userGateway, AdminAccess adminAccess, TemplateAccount templateAccount) {
        this.userGateway = userGateway;
        this.adminAccess = adminAccess;
        this.templateAccount = templateAccount;
    }

    public List<AdminUserDTO> list() {
        adminAccess.requireAdmin();
        return userGateway.findAll().stream()
                .sorted(Comparator.comparing(AppUser::getUsername, String.CASE_INSENSITIVE_ORDER))
                .map(user -> AdminUserDTO.of(user, isTemplate(user)))
                .toList();
    }

    /**
     * Adds the data of the template account to an existing account (merge, like an import of all parts).
     * @throws IllegalArgumentException without template, for the template itself, or when the template account is missing
     */
    public TemplateCopyDTO copyTemplate(long userId) {
        adminAccess.requireAdmin();
        final String template = templateAccount.username()
                .orElseThrow(() -> new IllegalArgumentException("Kein Vorlage-Konto eingerichtet (TEMPLATE_USER)."));
        final AppUser user = userGateway.getById(userId);
        if (isTemplate(user)) {
            throw new IllegalArgumentException("Die Vorlage lässt sich nicht in sich selbst kopieren.");
        }
        return templateAccount.copyTo(userId)
                .orElseThrow(() -> new IllegalArgumentException("Das Vorlage-Konto " + template + " fehlt."));
    }

    private boolean isTemplate(AppUser user) {
        return templateAccount.username().filter(name -> name.equalsIgnoreCase(user.getUsername())).isPresent();
    }

    public AdminUserDTO change(long userId, AdminUserRequest request) {
        final AppUser admin = adminAccess.requireAdmin();
        if (request.role() == null) {
            throw new IllegalArgumentException("Die Rolle fehlt.");
        }
        // Otherwise the last admin could lock everybody out of the admin tools.
        if (Objects.equals(admin.getId(), userId) && request.role() != RoleEnum.ADMIN) {
            throw new ForbiddenException("Die eigene Rolle Administrator kann nicht entfernt werden.");
        }
        if (Objects.equals(admin.getId(), userId) && request.readOnly()) {
            throw new ForbiddenException("Das eigene Konto kann nicht auf «Nur Lesen» gesetzt werden.");
        }
        final AppUser user = userGateway.getById(userId);
        user.setRole(request.role());
        user.setSharedListsBlocked(request.sharedListsBlocked());
        user.setReadOnly(request.readOnly());
        final AppUser saved = userGateway.save(user);
        return AdminUserDTO.of(saved, isTemplate(saved));
    }
}
