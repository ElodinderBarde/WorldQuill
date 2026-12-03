package ch.Elodin.RealmQuill.slices.clan.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import org.hibernate.annotations.Formula;
import lombok.AccessLevel;
import lombok.Setter;

import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.world.entity.Location;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Formula;
import java.util.List;

@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "npc_clan")
public class Clan implements NoteOwner {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private int id;
    @Column(name = "clan_name", unique = true)
    private String clan;
    // Loaded with the clan: the mappers read it after the transaction (open-in-view is off).
    @ManyToOne
    @JoinColumn(name = "location_ID")
    private Location location;
    // Political faction above the clan; the World tree and the summary show it, the clan API does not.
    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "faction_id")
    private Faction faction;
    // Counted when read; the stored column and its triggers were removed (migration V2).
    @Formula("(SELECT COUNT(*) FROM npc n WHERE n.clan_id = id)")
    private Integer memberCount;
    @Column(name = "is_family_clan", columnDefinition = "ENUM('Y','N')")
    @Enumerated(EnumType.STRING)
    private Familienclan isFamilyClan;
    /** No longer active (extinct, dissolved); it stays for the history of the world. */
    @Column(name = "historical", nullable = false)
    private boolean historical;
    @Column(name = "note_id")
    private Long noteId;
    // Text of the note (worldnotes_note). Read only: EntityNoteUpdater writes it.
    @Formula("(SELECT w.content FROM worldnotes_note w WHERE w.id = note_id)")
    @Setter(AccessLevel.NONE)
    private String clanNotes;
    // Back references, not part of any JSON answer: loading them after the transaction fails
    // (GET /api/reputations serialises the clan of each entry).
    @JsonIgnore
    @OneToMany(mappedBy = "sourceClan")
    private List<ReputationConflict> reputationConflictsAsSource;
    @JsonIgnore
    @OneToMany(mappedBy = "targetClan")
    private List<ReputationConflict> reputationConflictsAsTarget;
    @JsonIgnore
    @OneToMany(mappedBy = "clan", fetch = FetchType.LAZY)
    private List<Reputation> reputations;
    @ManyToOne
    @JoinColumn(name = "campaign_id")
    private Campaign campaign;

    @Override
    public void setNoteText(String noteText) {
        this.clanNotes = noteText;
    }

    @Override
    public String noteTitle() {
        return clan != null ? clan : "Clan " + id;
    }
}
