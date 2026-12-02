package ch.Elodin.RealmQuill.slices.layout.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.TenantId;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Grid layout of one page of one user. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "grid_layout")
public class GridLayout {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Enumerated(EnumType.STRING)
    @Column(name = "page", nullable = false, updatable = false, length = 30)
    private LayoutPage page;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "positions", nullable = false)
    private List<GridPosition> positions = new ArrayList<>();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public GridLayout(LayoutPage page) {
        this.page = page;
    }
}
