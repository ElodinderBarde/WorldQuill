package ch.Elodin.RealmQuill.core.framework.persistence;

import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.DefaultUser;

import org.hibernate.cfg.AvailableSettings;
import org.hibernate.context.spi.CurrentTenantIdentifierResolver;
import org.springframework.boot.autoconfigure.orm.jpa.HibernatePropertiesCustomizer;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;

import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Tenant of Hibernate (@TenantId owner_id) = id of the current user. Hibernate restricts every query and
 * every load of a world entity to this owner and sets it on insert.
 * <ul>
 *   <li>Logged-in user: its id.</li>
 *   <li>Login switched off: the default user (the whole application acts as this user).</li>
 *   <li>Login switched on, no user: an id that no row has, so nothing is visible.</li>
 *   <li>Logged-in user without web request (background job): its id.</li>
 *   <li>No web request and no user (application start, scheduled tasks): system tenant without restriction.</li>
 * </ul>
 */
@Component
public class OwnerTenantResolver implements CurrentTenantIdentifierResolver<Long>, HibernatePropertiesCustomizer {

    static final Long SYSTEM_TENANT = 0L;
    static final Long NOBODY = -1L;

    private final AuthenticationMode authenticationMode;
    private final JdbcTemplate jdbcTemplate;
    // Plain JDBC: a JPA query here would ask this resolver again for its tenant.
    private final AtomicReference<Long> defaultOwnerId = new AtomicReference<>();

    public OwnerTenantResolver(AuthenticationMode authenticationMode, JdbcTemplate jdbcTemplate) {
        this.authenticationMode = authenticationMode;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void customize(Map<String, Object> hibernateProperties) {
        hibernateProperties.put(AvailableSettings.MULTI_TENANT_IDENTIFIER_RESOLVER, this);
    }

    @Override
    public Long resolveCurrentTenantIdentifier() {
        // The user first: a background job (slice job) runs as its owner without a web request.
        final Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof AppUser user) {
            return user.getId();
        }
        if (RequestContextHolder.getRequestAttributes() == null) {
            return SYSTEM_TENANT;
        }
        return authenticationMode.isEnforced() ? NOBODY : defaultOwner();
    }

    @Override
    public boolean isRoot(Long tenantId) {
        return SYSTEM_TENANT.equals(tenantId);
    }

    @Override
    public boolean validateExistingCurrentSessions() {
        return true;
    }

    private Long defaultOwner() {
        final Long cached = defaultOwnerId.get();
        if (cached != null) {
            return cached;
        }
        final Long id = jdbcTemplate.query("SELECT id FROM app_users WHERE username = ?",
                (row, number) -> row.getLong(1), DefaultUser.USERNAME).stream().findFirst().orElse(NOBODY);
        if (!NOBODY.equals(id)) {
            defaultOwnerId.set(id);
        }
        return id;
    }
}
