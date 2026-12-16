package ch.Elodin.RealmQuill.slices.dashboard.framework.config;

import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.dashboard.adapter.persistence.JdbcDashboardCounts;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.DashboardCounterGateway;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.DashboardInteractor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class DashboardConfig {

    @Bean
    public DashboardInteractor dashboardInteractor(DashboardCounterGateway counters, JdbcTemplate jdbc,
                                                   CurrentUserGateway currentUser) {
        return new DashboardInteractor(counters, new JdbcDashboardCounts(jdbc), currentUser);
    }
}
