package ch.Elodin.RealmQuill.slices.reputation.entity;

import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.player.entity.PlayerCharacter;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.TenantId;

import java.util.List;

/**
 * Standing of the party (playerCharacter = null) or of one player character with a clan or a faction (targetFaction).
 * Old rows may name a faction as text instead of a clan, and may be bound to a location.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "reputation")
public class Reputation {

    public static final int MIN_AMOUNT = -1000;
    public static final int MAX_AMOUNT = 1000;

    // Owner (app_users.id), taken from the parent row by migration V7. Hibernate fills it on insert
    // and restricts every query to the current user, like owner_id of the world tables (V5).
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "faction")
    private String faction;
    // Changed only through applyChange, so the value always stays in range.
    @Setter(AccessLevel.NONE)
    @Column(name = "amount", nullable = false)
    private int amount;
    @ManyToOne
    @JoinColumn(name = "location_ID")
    private Location location;
    @ManyToOne
    @JoinColumn(name = "fk_clan_ID")
    private Clan clan;
    @ManyToOne
    @JoinColumn(name = "player_character_id")
    private PlayerCharacter playerCharacter;
    /** Faction of the World tree (political or religious) instead of a clan; the old text column is "faction". */
    @ManyToOne
    @JoinColumn(name = "faction_id")
    private Faction targetFaction;

    /** Change that would take effect within MIN_AMOUNT..MAX_AMOUNT, without changing the value (preview). */
    public int effectiveChange(int change) {
        return Math.max(MIN_AMOUNT, Math.min(MAX_AMOUNT, amount + change)) - amount;
    }

    /** Adds the change within MIN_AMOUNT..MAX_AMOUNT and returns the change that really took effect. */
    public int applyChange(int change) {
        final int effective = effectiveChange(change);
        amount += effective;
        return effective;
    }

    /**
     * Sets the value back to start and applies the bookings again, oldest first. Used after a booking was removed:
     * every later booking gets its new value after, and the limits apply again.
     */
    public void replay(int start, List<ReputationEvent> bookingsOldestFirst) {
        amount = Math.max(MIN_AMOUNT, Math.min(MAX_AMOUNT, start));
        for (final ReputationEvent booking : bookingsOldestFirst) {
            applyChange(booking.getAmountChange());
            booking.setAmountAfter(amount);
        }
    }

    public ReputationTier tier() {
        return ReputationTier.of(amount);
    }

    /** Clan name, or the faction text of old rows. */
    public String partyName() {
        if (clan != null) return clan.getClan();
        return targetFaction != null ? targetFaction.getName() : faction;
    }
}
