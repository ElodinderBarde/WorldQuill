package ch.Elodin.RealmQuill.slices.dashboard.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardCounter;
import ch.Elodin.RealmQuill.slices.dashboard.framework.persistence.DashboardCounterRepository;
import ch.Elodin.RealmQuill.slices.dashboard.usecase.DashboardCounterGateway;

import org.springframework.stereotype.Component;

@Component
public class JpaDashboardCounterGateway extends JpaEntityGateway<DashboardCounter, Long> implements DashboardCounterGateway {

    public JpaDashboardCounterGateway(DashboardCounterRepository repository) {
        super(repository, DashboardCounter.class);
    }
}
