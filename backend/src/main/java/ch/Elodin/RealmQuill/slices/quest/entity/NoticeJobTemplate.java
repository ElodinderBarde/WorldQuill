package ch.Elodin.RealmQuill.slices.quest.entity;

import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;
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
import org.hibernate.annotations.TenantId;

/** Nonsense job of the notice board (no real quest). placeKind null: for every kind of place. */
@Getter @NoArgsConstructor
@Entity @Table(name = "notice_job_template")
public class NoticeJobTemplate {

    public static final int MAX_TITLE_LENGTH = 120;
    public static final int MAX_TEXT_LENGTH = 1000;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Enumerated(EnumType.STRING)
    @Column(name = "place_kind", length = 10)
    private PlaceKind placeKind;

    @Column(name = "title", nullable = false, length = MAX_TITLE_LENGTH)
    private String title;

    @Column(name = "text", nullable = false, length = MAX_TEXT_LENGTH)
    private String text;

    public NoticeJobTemplate(PlaceKind placeKind, String title, String text) {
        change(placeKind, title, text);
    }

    /** Throws IllegalArgumentException for an empty or too long title or text, or a battlemap as kind. */
    public final void change(PlaceKind placeKind, String title, String text) {
        if (placeKind == PlaceKind.BATTLEMAP) {
            throw new IllegalArgumentException("Eine Battlemap hat kein Anschlagsbrett.");
        }
        this.placeKind = placeKind;
        this.title = required(title, MAX_TITLE_LENGTH, "Titel");
        this.text = required(text, MAX_TEXT_LENGTH, "Text");
    }

    private static String required(String value, int maxLength, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Der " + field + " fehlt.");
        }
        final String trimmed = value.trim();
        if (trimmed.length() > maxLength) {
            throw new IllegalArgumentException("Der " + field + " ist zu lang (höchstens " + maxLength + " Zeichen).");
        }
        return trimmed;
    }
}
