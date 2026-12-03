package ch.Elodin.RealmQuill.core.framework.image;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/** Row of {@link DatabaseImageStorage}: image content as BLOB. Shared by all users (no tenant). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "image_blob")
public class ImageBlob {

    @Id
    @Column(name = "image_key", length = 100)
    private String key;

    @Column(name = "media_type", nullable = false, length = 30)
    private String mediaType;

    // Lazy: lists and existence checks do not load the megabytes.
    @Basic(fetch = FetchType.LAZY)
    @Column(name = "content", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] content;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}
