package ch.Elodin.RealmQuill.slices.world.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import org.hibernate.annotations.Formula;
import org.hibernate.annotations.TenantId;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

/** World of a user (campaign): all factions, settlements, clans and quests belong to one world. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "campaign")
public class Campaign implements NoteOwner {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "campaign_ID")
    private int id;

    @Column(name = "campaign_name")
    private String campaignName;

    // Owner of the campaign (= world), required since V3. Tenant id like owner_id of the other world tables.
    @TenantId
    @Column(name = "app_user_id", nullable = false, updatable = false)
    private Long appUserId;

    @Column(name = "note_id")
    private Long noteId;

    // Current time of day in this world; NPCs show the place of their daily routine for it.
    @Enumerated(EnumType.STRING)
    @Column(name = "time_of_day", nullable = false, length = 10)
    private TimeOfDay timeOfDay = TimeOfDay.MORNING;

    // How this world shows prices; the prices stay in copper.
    @Enumerated(EnumType.STRING)
    @Column(name = "currency_mode", nullable = false, length = 10)
    private CurrencyMode currencyMode = CurrencyMode.COINS;

    // Own units (mode CUSTOM), ordered from the largest value down; stays when the mode changes back.
    @Convert(converter = CurrencyUnitsConverter.class)
    @Column(name = "currency_units")
    private List<CurrencyUnit> currencyUnits = List.of();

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
        return campaignName != null ? campaignName : "Welt " + id;
    }
}
