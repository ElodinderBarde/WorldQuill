package ch.Elodin.RealmQuill.slices.world.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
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
 * Marker on a map (place, world, floor of a shop interior). x and y are shares of the image (0 ... 1), so the marker stays at its
 * place for every display size. It can point to a shop or an NPC and has a note.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "map_marker")
public class MapMarker implements NoteOwner, MapScoped {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    // Exactly one of location, campaign, imageId and drawnMapId names the map that holds the marker (see MapScope).
    @ManyToOne
    @JoinColumn(name = "location_id")
    private Location location;
    @ManyToOne
    @JoinColumn(name = "campaign_id")
    private Campaign campaign;
    /** Floor of a shop interior: id of the gallery image (no relation, the gallery is another slice). */
    @Column(name = "image_id")
    private Long imageId;
    /** Drawn floor of a shop interior: id of the live Map Maker interior (no relation, the map is another slice). */
    @Column(name = "drawn_map_id")
    private Long drawnMapId;
    /** Place whose map opens on a double click (for example a city on the world map). */
    @ManyToOne
    @JoinColumn(name = "linked_location_id")
    private Location linkedLocation;
    /**
     * Layer of the map that shows or hides it with others; null: no layer. LAZY: Npc loads its home marker with all
     * eager references in one join, and MySQL allows at most 61 tables per join; the DTO only needs the id.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "layer_id")
    private MapLayer layer;
    /** Height level of a Map Maker map (Etage, -1 sewers, 0 ground, +1 upper floor); null: on every level. */
    @Column(name = "level_no")
    private Integer level;
    @Column(name = "pos_x", nullable = false)
    private double x;
    @Column(name = "pos_y", nullable = false)
    private double y;
    @Column(name = "label", nullable = false)
    private String label;
    /** NPC symbol (key such as "katze", npc/entity/EnumSymbol), building key (for example "taverne") or null for a plain pin. */
    @Column(name = "flag", length = 40)
    private String flag;
    /** Key of the color palette of the frontend (for example "red") or null for the color of the theme. */
    @Column(name = "color", length = 20)
    private String color;
    @ManyToOne
    @JoinColumn(name = "shop_id")
    private Shop shop;
    @ManyToOne
    @JoinColumn(name = "npc_id")
    private Npc npc;
    /** Clan of the place (for example a clan house); the map shows its crest. */
    @ManyToOne
    @JoinColumn(name = "clan_id")
    private Clan clan;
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
