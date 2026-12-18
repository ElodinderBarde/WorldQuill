package ch.Elodin.RealmQuill.slices.world.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Formula;
import org.hibernate.annotations.TenantId;

/**
 * Other place: neither city nor village (ruin, fortress, dungeon ...), or a hamlet or special place (SiteType).
 * Its facts are on the location.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "site")
public class Site implements NoteOwner {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "name", nullable = false)
    private String name;
    /** Kind of the place in words, for example "Ruine". */
    @Column(name = "site_kind")
    private String kind;
    /** Type of the place; null = other place without type. */
    @Enumerated(EnumType.STRING)
    @Column(name = "site_type", length = 20)
    private SiteType siteType;
    @Column(name = "note_id")
    private Long noteId;
    // Text of the note (worldnotes_note). Read only: EntityNoteUpdater writes it.
    @Formula("(SELECT w.content FROM worldnotes_note w WHERE w.id = note_id)")
    @Setter(AccessLevel.NONE)
    private String notes;

    @Override
    public void setNoteText(String noteText) {
        this.notes = noteText;
    }

    @Override
    public String noteTitle() {
        return name != null ? name : "Ort " + id;
    }
}
