package ch.Elodin.RealmQuill.slices.theme.entity;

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

/**
 * Ready-made theme, the same for all users (no tenant). The theme files in the backend resources are the source;
 * the StandardThemeSeeder writes this table. The background image is a link (imageSourceUrl) and, after the
 * download, a copy in the ImageStorage (imageKey).
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "standard_theme")
public class StandardTheme {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "values_json", nullable = false, columnDefinition = "MEDIUMTEXT")
    private String valuesJson;

    @Column(name = "content_hash", nullable = false, length = 64)
    private String contentHash;

    @Column(name = "image_source_url", length = 1000)
    private String imageSourceUrl;

    @Column(name = "image_key", length = 100)
    private String imageKey;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
