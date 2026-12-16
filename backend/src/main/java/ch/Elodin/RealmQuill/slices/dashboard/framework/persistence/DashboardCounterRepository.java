package ch.Elodin.RealmQuill.slices.dashboard.framework.persistence;

import ch.Elodin.RealmQuill.slices.dashboard.entity.DashboardCounter;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DashboardCounterRepository extends JpaRepository<DashboardCounter, Long> {
}
