package ch.Elodin.RealmQuill.slices.world.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import org.hibernate.annotations.Formula;
import lombok.AccessLevel;
import lombok.Setter;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "city")
public class City implements NoteOwner {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "city_ID")
    private int id;
    @Column(name = "city_name", unique = true)
    private String cityName;
    @Column(name = "citymap")
    private String citymap;
    @Column(name = "note_id")
    private Long noteId;
    // Text of the note (worldnotes_note). Read only: EntityNoteUpdater writes it.
    @Formula("(SELECT w.content FROM worldnotes_note w WHERE w.id = note_id)")
    @Setter(AccessLevel.NONE)
    private String notes;
    // Kompatibilität mit Location.toString()
    public String getCity_name() { return cityName; }

    @Override
    public void setNoteText(String noteText) {
        this.notes = noteText;
    }

    @Override
    public String noteTitle() {
        return cityName != null ? cityName : "Stadt " + id;
    }
}
