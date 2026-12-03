package ch.Elodin.RealmQuill.slices.admin.entity;

import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

/** Switch of a function for all users (no tenant). */
@Getter @NoArgsConstructor
@Entity @Table(name = "feature_flag")
public class FeatureFlag {

    @Id
    @Enumerated(EnumType.STRING)
    @Column(name = "feature", length = 40)
    private Feature feature;

    @Column(name = "active", nullable = false)
    private boolean active;

    @Column(name = "everyone", nullable = false)
    private boolean everyone;

    // Null: only admins.
    @Enumerated(EnumType.STRING)
    @Column(name = "role_group", length = 20)
    private RoleEnum roleGroup;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public FeatureFlag(Feature feature, boolean active, boolean everyone, RoleEnum roleGroup, Instant updatedAt) {
        this.feature = feature;
        change(active, everyone, roleGroup, updatedAt);
    }

    /** An admin has every active function; the others need "everyone" or their role in the group. */
    public boolean isEnabledFor(RoleEnum role) {
        return active && (everyone || role == RoleEnum.ADMIN || role == roleGroup);
    }

    public void change(boolean active, boolean everyone, RoleEnum roleGroup, Instant updatedAt) {
        this.active = active;
        this.everyone = everyone;
        this.roleGroup = roleGroup;
        this.updatedAt = updatedAt;
    }
}
