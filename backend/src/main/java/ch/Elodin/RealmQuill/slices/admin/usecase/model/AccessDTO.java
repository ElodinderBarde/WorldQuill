package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import ch.Elodin.RealmQuill.slices.admin.entity.Feature;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

import java.util.Set;

/** What the current user may use; the frontend shows or hides pages and menu entries with it. */
public record AccessDTO(RoleEnum role, boolean admin, Set<Feature> features) {
}
