package ch.Elodin.RealmQuill.slices.reputation.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.time.Instant;

/** One change of a reputation. causedBy: the change with the related clan that triggered this one. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "reputation_event")
public class ReputationEvent {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reputation_id")
    private Reputation reputation;

    @Column(name = "amount_change", nullable = false)
    private int amountChange;

    @Column(name = "amount_after", nullable = false)
    private int amountAfter;

    @Column(name = "reason")
    private String reason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "caused_by_id")
    private ReputationEvent causedBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    /** Value of the standing before this booking. */
    public int amountBefore() {
        return amountAfter - amountChange;
    }
}
