package ch.Elodin.RealmQuill.slices.player.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.time.Instant;

/** Group of player characters with its own cash and inventory; any number of members. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "party")
public class Party {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(nullable = false)
    private String name;

    @Embedded
    private Purse purse = Purse.EMPTY;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public Party(String name, Instant createdAt) {
        this.name = name;
        this.createdAt = createdAt;
    }
}
