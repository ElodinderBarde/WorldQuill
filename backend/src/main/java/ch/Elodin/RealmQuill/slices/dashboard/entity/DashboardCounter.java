package ch.Elodin.RealmQuill.slices.dashboard.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.TenantId;

/** Stored part of a dashboard figure in one world (campaignId null: over all worlds). */
@Getter @NoArgsConstructor
@Entity @Table(name = "dashboard_counter")
public class DashboardCounter {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "campaign_id", updatable = false)
    private Integer campaignId;

    @Enumerated(EnumType.STRING)
    @Column(name = "figure", nullable = false, updatable = false, length = 30)
    private DashboardFigure figure;

    @Column(name = "amount", nullable = false)
    private int amount;

    public DashboardCounter(Integer campaignId, DashboardFigure figure) {
        this.campaignId = campaignId;
        this.figure = figure;
    }

    public void add(int delta) {
        amount = Math.addExact(amount, delta);
    }
}
