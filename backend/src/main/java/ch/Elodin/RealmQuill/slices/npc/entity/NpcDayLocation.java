package ch.Elodin.RealmQuill.slices.npc.entity;

import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import ch.Elodin.RealmQuill.slices.world.entity.MapMarker;
import ch.Elodin.RealmQuill.slices.world.entity.TimeOfDay;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

/** Place of an NPC at one time of day (daily routine); at most one per NPC and time of day. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_day_location")
public class NpcDayLocation {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "npc_id", updatable = false)
    private Npc npc;

    @Enumerated(EnumType.STRING)
    @Column(name = "time_of_day", nullable = false, length = 10, updatable = false)
    private TimeOfDay timeOfDay;

    @ManyToOne
    @JoinColumn(name = "location_id")
    private Location location;

    // Target inside the place: a shop or a marker of the place map, at most one of both.
    // LAZY: both have many eager references; joined with the NPC they would pass the MySQL limit of 61 tables per join.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shop_id")
    private Shop shop;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "marker_id")
    private MapMarker marker;

    @Column(name = "position", length = 100)
    private String position;

    @Enumerated(EnumType.STRING)
    @Column(name = "activity", length = 10)
    private DayActivity activity;
}
