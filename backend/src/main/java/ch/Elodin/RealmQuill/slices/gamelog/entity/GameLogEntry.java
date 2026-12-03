package ch.Elodin.RealmQuill.slices.gamelog.entity;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.time.Instant;

/** One entry of the game log. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "game_log_entry")
public class GameLogEntry {

    public static final int MAX_TEXT_LENGTH = 500;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "campaign_id", updatable = false)
    private Integer campaignId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 20, updatable = false)
    private GameLogKind kind;

    @Column(name = "text", nullable = false, length = MAX_TEXT_LENGTH)
    private String text;
}
