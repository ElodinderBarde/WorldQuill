package ch.Elodin.RealmQuill.slices.world.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Formula;
import org.hibernate.annotations.TenantId;

/** Political faction of a campaign (confederation, kingdom ...): settlements and clans belong to it. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "faction")
public class Faction implements NoteOwner {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "campaign_id")
    private Campaign campaign;
    @Column(name = "name", nullable = false)
    private String name;
    @ManyToOne
    @JoinColumn(name = "government_type_id")
    private GovernmentType governmentType;
    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false)
    private FactionKind kind = FactionKind.POLITICAL;
    /** Merged clan: its roles and NPCs stand directly under the faction in the World tree. */
    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "core_clan_id", unique = true)
    private Clan coreClan;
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
        return name != null ? name : "Fraktion " + id;
    }
}
