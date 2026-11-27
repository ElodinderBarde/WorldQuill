package ch.Elodin.RealmQuill.slices.world.entity;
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

    // Owner of the campaign (= world). Required since migration V3.
    @Column(name = "app_user_id", nullable = false)
    private Long appUserId;
}
