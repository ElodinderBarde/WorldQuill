package ch.Elodin.RealmQuill.slices.quest.entity;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.TenantId;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import org.hibernate.annotations.Formula;
import lombok.AccessLevel;
import lombok.Setter;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import java.util.List;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;



@Getter
@Setter
@Entity
@Table(name = "quest")
public class Quest implements NoteOwner {

    // Owner (app_users.id). Hibernate fills it on insert and restricts every query to the current user.
    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "quest_ID")
	private int questID;

	@Column(name = "questname")
	private String QuestName;

	@Column(name = "description")
	private String description;

	
	
	
	@Column(name = "status")
	@Enumerated(EnumType.STRING)
	private EnumQuest status;

	@Column(name = "gruppe")
	private String group;

	// Reward in copper pieces (null = none); the world shows it in its currency.
	@Column(name = "reward_copper")
	private Integer rewardCopper;

	// Item of the catalog as reward; loaded with the quest (the item table has no relations).
	@ManyToOne
	@JoinColumn(name = "reward_item_id")
	private Item rewardItem;

	// Further reward as free text.
	@Column(name = "price_item")
	private String rewardText;

	
	@ManyToOne
	@JoinColumn(name="questlocation")
	private Location questlocation;
	
    @Column(name = "note_id")
    private Long noteId;
    // Text of the note (worldnotes_note). Read only: EntityNoteUpdater writes it.
    @Formula("(SELECT w.content FROM worldnotes_note w WHERE w.id = note_id)")
    @Setter(AccessLevel.NONE)
    private String notes;

	@Column(name = "is_active")
	private boolean active;

	/** When the quest starts (free text, V70). */
	@Column(name = "start_condition")
	private String startCondition;

	/** When the quest is done (free text, V70). */
	@Column(name = "end_condition")
	private String endCondition;

	@Column(name = "is_main_quest", nullable = false)
	private boolean mainQuest;

	/** Posted on the notice board of its place (V75). */
	@Column(name = "posted", nullable = false)
	private boolean posted;

	@JsonIgnore
	@ManyToOne
	@JoinColumn(name = "previous_quest_id")
	private Quest previousQuest;

	@JsonIgnore
	@OneToMany(mappedBy = "previousQuest")
	private List<Quest> nextQuests;

	@ManyToOne
	@JoinColumn(name = "campaign_ID")
	private Campaign campaign;

	
    @Override
    public void setNoteText(String noteText) {
        this.notes = noteText;
    }

    @Override
    public String noteTitle() {
        return QuestName != null ? QuestName : "Quest";
    }
}
