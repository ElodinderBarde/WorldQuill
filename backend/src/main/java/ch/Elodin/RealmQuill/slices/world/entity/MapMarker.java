package ch.Elodin.RealmQuill.slices.world.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Formula;
import org.hibernate.annotations.TenantId;

/**
 * Marker on the map of a location. x and y are shares of the image (0 ... 1), so the marker stays at its
 * place for every display size. It can point to a shop or an NPC and has a note.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "map_marker")
public class MapMarker implements NoteOwner {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "location_id")
    private Location location;
    @Column(name = "pos_x", nullable = false)
    private double x;
    @Column(name = "pos_y", nullable = false)
    private double y;
    @Column(name = "label", nullable = false)
    private String label;
    /** NPC symbol (letter a ... z), building key (for example "taverne") or null for a plain pin. */
    @Column(name = "flag", length = 40)
    private String flag;
    @ManyToOne
    @JoinColumn(name = "shop_id")
    private Shop shop;
    @ManyToOne
    @JoinColumn(name = "npc_id")
    private Npc npc;
    /** Which note the marker shows: its own or the one of the linked shop or NPC. */
    @Enumerated(EnumType.STRING)
    @Column(name = "note_source", nullable = false)
    private MarkerNoteSource noteSource = MarkerNoteSource.OWN;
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
        return label != null ? label : "Markierung " + id;
    }

    /**
     * Owner of the note that the marker shows and edits: the linked shop or NPC when the marker shares its note,
     * else the marker itself (also when the chosen link is missing).
     */
    public NoteOwner shownNoteOwner() {
        if (noteSource == MarkerNoteSource.SHOP && shop != null) return shop;
        if (noteSource == MarkerNoteSource.NPC && npc != null) return npc;
        return this;
    }

    /** Text of the shown note. */
    public String shownNotes() {
        if (noteSource == MarkerNoteSource.SHOP && shop != null) return shop.getNotes();
        if (noteSource == MarkerNoteSource.NPC && npc != null) return npc.getNotes();
        return notes;
    }
}
