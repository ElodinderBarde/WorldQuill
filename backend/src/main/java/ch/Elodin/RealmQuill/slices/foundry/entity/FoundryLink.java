package ch.Elodin.RealmQuill.slices.foundry.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/** Coupling of a user with one Foundry world; the token of the module is stored only as hash. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "foundry_link")
public class FoundryLink {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "owner_id", nullable = false, unique = true)
    private Long ownerId;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    /** Title of the Foundry world at the time of the coupling (only for the display). */
    @Column(length = 120)
    private String world;

    @Column(name = "linked_at", nullable = false)
    private Instant linkedAt;
}
