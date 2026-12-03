package ch.Elodin.RealmQuill.slices.admin.usecase.model;

import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;

/** @param roleGroup null: only admins */
public record FeatureFlagRequest(boolean active, boolean everyone, RoleEnum roleGroup) {
}
