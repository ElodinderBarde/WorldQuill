package ch.Elodin.RealmQuill.slices.backup.framework.security;

import ch.Elodin.RealmQuill.core.framework.persistence.OwnerTenantResolver;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.backup.usecase.BackupOwner;

/** Owner from the tenant resolver of Hibernate, so the backup sees exactly the rows that the pages show. */
public class TenantBackupOwner implements BackupOwner {

    private final OwnerTenantResolver tenantResolver;

    public TenantBackupOwner(OwnerTenantResolver tenantResolver) {
        this.tenantResolver = tenantResolver;
    }

    // Tenant 0 (system, no request) and -1 (nobody) are no users.
    @Override
    public long currentOwnerId() {
        final Long ownerId = tenantResolver.resolveCurrentTenantIdentifier();
        if (ownerId == null || ownerId <= 0) {
            throw new ForbiddenException("Sicherung nur mit angemeldetem Benutzer");
        }
        return ownerId;
    }
}
