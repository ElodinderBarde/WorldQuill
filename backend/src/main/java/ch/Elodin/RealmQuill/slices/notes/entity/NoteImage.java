package ch.Elodin.RealmQuill.slices.notes.entity;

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

/** Image of the Markdown texts of a user; a text embeds it by its name: ![[fileName]]. */
@Getter @NoArgsConstructor
@Entity @Table(name = "note_image")
public class NoteImage {

    public static final int MAX_FILE_NAME_LENGTH = 120;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "file_name", nullable = false, length = MAX_FILE_NAME_LENGTH)
    private String fileName;

    @Column(name = "image_key", nullable = false)
    private String imageKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public NoteImage(String fileName, String imageKey, Instant createdAt) {
        this.fileName = fileName;
        this.imageKey = imageKey;
        this.createdAt = createdAt;
    }
}
