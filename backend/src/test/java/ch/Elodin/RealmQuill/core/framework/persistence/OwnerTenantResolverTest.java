package ch.Elodin.RealmQuill.core.framework.persistence;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Without web request (thread of a background job, application start). The JdbcTemplate is not needed here. */
class OwnerTenantResolverTest {

    private static final long OWNER = 42L;

    private final OwnerTenantResolver resolver = new OwnerTenantResolver(() -> true, null);

    @AfterEach
    void clearLogin() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void backgroundJobSeesOnlyTheDataOfItsOwner() {
        final AppUser owner = AppUser.builder().id(OWNER).username("alice").build();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(owner, null, List.of()));

        assertThat(resolver.resolveCurrentTenantIdentifier()).isEqualTo(OWNER);
    }

    @Test
    void startWithoutUserUsesTheSystemTenant() {
        assertThat(resolver.resolveCurrentTenantIdentifier()).isEqualTo(OwnerTenantResolver.SYSTEM_TENANT);
    }
}
