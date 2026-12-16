package ch.Elodin.RealmQuill.slices.dashboard.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardCounter;

/** Counters of the current user (the tenant restricts every query, also findAll). */
public interface DashboardCounterGateway extends EntityGateway<DashboardCounter, Long> {
}
