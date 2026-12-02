package ch.Elodin.RealmQuill.slices.info.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/** Markdown text of the operator, the same for all users (no tenant). */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "info_text")
public class InfoText {

    public static final int MAX_CONTENT_LENGTH = 20_000;

    @Id
    @Enumerated(EnumType.STRING)
    @Column(name = "text_key", length = 30)
    private InfoTextKey key;

    @Column(name = "content", nullable = false, columnDefinition = "MEDIUMTEXT")
    private String content;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public InfoText(InfoTextKey key) {
        this.key = key;
    }
}
