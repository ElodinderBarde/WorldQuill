package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.util.List;

/** Named set of marker symbols; the map filter shows only markers with one of these symbols. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "map_filter_group")
public class MapFilterGroup {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "name", nullable = false, length = 40)
    private String name;
    @Convert(converter = FlagListConverter.class)
    @Column(name = "flags", nullable = false, columnDefinition = "json")
    private List<String> flags = List.of();
}
