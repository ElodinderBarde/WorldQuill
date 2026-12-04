package ch.Elodin.RealmQuill.slices.monster.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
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

/** Own PDF copy of a source book; only its owner sees it. The name is the source of the monsters (sourceBook). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "own_source_book")
public class OwnSourceBook {

    public static final int MAX_NAME_LENGTH = 100;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "name", nullable = false)
    private String name;

    // Null: the file is missing (row from a backup); the book counts as not available.
    @Column(name = "file_key")
    private String fileKey;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public boolean hasFile() {
        return fileKey != null;
    }
}
