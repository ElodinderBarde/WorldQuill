package ch.Elodin.RealmQuill.slices.player.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Formula;
import org.hibernate.annotations.TenantId;

import java.time.Instant;

/** Group of player characters with its own cash and inventory; any number of members. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "party")
public class Party implements NoteOwner {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(nullable = false)
    private String name;

    @Embedded
    private Purse purse = Purse.EMPTY;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    /** Home page and combat show only the members of the active party (at most one per user). */
    @Column(name = "active", nullable = false)
    private boolean active;

    /** Info note of the party in the World view. */
    @Column(name = "note_id")
    private Long noteId;

    // Text of the note (worldnotes_note). Read only: EntityNoteUpdater writes it.
    @JsonIgnore
    @Formula("(SELECT w.content FROM worldnotes_note w WHERE w.id = note_id)")
    @Setter(AccessLevel.NONE)
    private String notes;

    public Party(String name, Instant createdAt) {
        this.name = name;
        this.createdAt = createdAt;
    }

    @Override
    public void setNoteText(String noteText) {
        this.notes = noteText;
    }

    @Override
    public String noteTitle() {
        return name != null ? name : "Party " + id;
    }
}
