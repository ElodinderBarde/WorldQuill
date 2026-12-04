package ch.Elodin.RealmQuill.slices.gallery.entity;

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
import org.hibernate.annotations.TenantId;

import java.time.Instant;

/** One image of an entity (see ImageSubject). The content lies in the ImageStorage under imageKey. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "gallery_image")
public class GalleryImage {

    public static final int MAX_CAPTION_LENGTH = 200;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Enumerated(EnumType.STRING)
    @Column(name = "subject", nullable = false)
    private ImageSubject subject;

    @Column(name = "subject_id", nullable = false)
    private int subjectId;

    @Column(name = "caption")
    private String caption;

    // Place in the list of the entity (floors of a shop interior), 0 = first.
    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "image_key", nullable = false)
    private String imageKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}
