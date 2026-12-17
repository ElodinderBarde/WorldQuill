package ch.Elodin.RealmQuill.slices.admin.framework.config;

import ch.Elodin.RealmQuill.core.usecase.lookup.SharedListVisibility;
import ch.Elodin.RealmQuill.slices.admin.adapter.persistence.JdbcSharedListVisibility;
import ch.Elodin.RealmQuill.slices.admin.adapter.persistence.JdbcUserActivityCounts;
import ch.Elodin.RealmQuill.slices.admin.usecase.UserStatisticsInteractor;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import org.springframework.jdbc.core.JdbcTemplate;
import ch.Elodin.RealmQuill.core.usecase.lookup.LookupWritePolicy;
import ch.Elodin.RealmQuill.slices.admin.adapter.release.NoReleaseSource;
import ch.Elodin.RealmQuill.slices.admin.usecase.FeatureFlagGateway;
import ch.Elodin.RealmQuill.slices.admin.usecase.FeatureFlagInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.ReleaseSource;
import ch.Elodin.RealmQuill.slices.admin.usecase.SharedListAccess;
import ch.Elodin.RealmQuill.slices.admin.usecase.ActiveUserTracker;
import ch.Elodin.RealmQuill.slices.admin.usecase.ActiveUsersInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.UpdateCheckInteractor;
import ch.Elodin.RealmQuill.slices.admin.usecase.UserAdminInteractor;
import ch.Elodin.RealmQuill.slices.admin.adapter.template.BackupTemplateAccount;
import ch.Elodin.RealmQuill.slices.backup.usecase.TemplateAccountCopy;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.util.Optional;

/** Wiring of the admin slice. */
@Configuration
public class AdminConfig {

    // Without a version in the jar manifest (start from the IDE or with mvn spring-boot:run).
    private static final String DEVELOPMENT_VERSION = "dev";

    @Bean
    public FeatureFlagInteractor featureFlagInteractor(FeatureFlagGateway gateway, AdminAccess adminAccess) {
        return new FeatureFlagInteractor(gateway, adminAccess, Clock.systemUTC());
    }

    @Bean
    public UserAdminInteractor userAdminInteractor(AppUserGateway userGateway, AdminAccess adminAccess,
                                                   TemplateAccountCopy templateCopy) {
        return new UserAdminInteractor(userGateway, adminAccess, new BackupTemplateAccount(templateCopy));
    }

    @Bean
    public LookupWritePolicy sharedListAccess(AdminAccess adminAccess) {
        return new SharedListAccess(adminAccess);
    }

    @Bean
    public SharedListVisibility sharedListVisibility(JdbcTemplate jdbc, CurrentUserGateway currentUser) {
        return new JdbcSharedListVisibility(jdbc, currentUser);
    }

    @Bean
    public UserStatisticsInteractor userStatisticsInteractor(AppUserGateway userGateway, AdminAccess adminAccess, JdbcTemplate jdbc) {
        return new UserStatisticsInteractor(userGateway, adminAccess, new JdbcUserActivityCounts(jdbc));
    }

    // Server preparation: replace NoReleaseSource as soon as the server offers a release file.
    @Bean
    public ReleaseSource releaseSource() {
        return new NoReleaseSource();
    }

    @Bean
    public ActiveUserTracker activeUserTracker() {
        return new ActiveUserTracker(Clock.systemUTC());
    }

    @Bean
    public UpdateCheckInteractor updateCheckInteractor(AdminAccess adminAccess, ReleaseSource releaseSource,
                                                       ActiveUserTracker activeUserTracker) {
        final String version = Optional.ofNullable(AdminConfig.class.getPackage().getImplementationVersion())
                .orElse(DEVELOPMENT_VERSION);
        return new UpdateCheckInteractor(adminAccess, releaseSource, version, activeUserTracker);
    }

    @Bean
    public ActiveUsersInteractor activeUsersInteractor(AdminAccess adminAccess, ActiveUserTracker activeUserTracker) {
        return new ActiveUsersInteractor(adminAccess, activeUserTracker);
    }
}
