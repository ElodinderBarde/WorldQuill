package ch.Elodin.RealmQuill.slices.world.entity;

import org.hibernate.annotations.TenantId;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "campaign")
public class Campaign {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "campaign_ID")
    private int id;
    @Column(name = "campaign_name")
    private String campaignName;

    // Owner of the campaign (= world), required since V3. Tenant id like owner_id of the other world tables.
    @TenantId
    @Column(name = "app_user_id", nullable = false, updatable = false)
    private Long appUserId;
}
