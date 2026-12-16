package ch.Elodin.RealmQuill.slices.world.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.TenantId;

import java.time.Instant;

/** Own symbol of the map markers; a marker uses it with the flag "eigen:" + symbolKey. */
@Getter @NoArgsConstructor
@Entity @Table(name = "own_map_symbol")
public class OwnMapSymbol {

    public static final int MAX_NAME_LENGTH = 60;
    public static final String FLAG_PREFIX = "eigen:";

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "symbol_key", nullable = false, length = 20, updatable = false)
    private String symbolKey;

    @Column(name = "name", nullable = false, length = MAX_NAME_LENGTH)
    private String name;

    @Column(name = "image_key", nullable = false)
    private String imageKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public OwnMapSymbol(String symbolKey, String name, String imageKey, Instant createdAt) {
        this.symbolKey = symbolKey;
        rename(name);
        this.imageKey = imageKey;
        this.createdAt = createdAt;
    }

    public final void rename(String newName) {
        this.name = validName(newName);
    }

    /** The trimmed name; throws IllegalArgumentException for an empty or too long name. */
    public static String validName(String name) {
        if (name == null || name.isBlank() || name.trim().length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name fehlt oder ist länger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return name.trim();
    }

    public String flag() {
        return FLAG_PREFIX + symbolKey;
    }
}
