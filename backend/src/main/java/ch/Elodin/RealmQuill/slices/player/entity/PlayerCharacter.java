package ch.Elodin.RealmQuill.slices.player.entity;

import ch.Elodin.RealmQuill.core.entity.NoteOwner;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Background;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Gender;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.NpcClass;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Race;
import ch.Elodin.RealmQuill.slices.npc.entity.attribute.Subclass;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Embedded;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Formula;
import org.hibernate.annotations.TenantId;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** Character of a player, imported from a character sheet. Each DM (user) sees only his own characters. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "player_character")
public class PlayerCharacter implements NoteOwner {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @TenantId
    @JsonIgnore
    @Column(name = "owner_id", nullable = false, updatable = false)
    private Long ownerId;

    @Column(name = "character_name", nullable = false)
    private String characterName;

    /** Party of the character (null = none); loaded with the character, the DTO shows its name. */
    @ManyToOne
    @JoinColumn(name = "party_id")
    private Party party;

    /** true: the DM set the player name himself; a new import keeps it. */
    @Column(name = "player_name_custom", nullable = false)
    private boolean playerNameCustom;

    @Embedded
    private Purse purse = Purse.EMPTY;

    @Column(name = "player_name")
    private String playerName;

    @ManyToOne @JoinColumn(name = "race_id")
    private Race race;

    @ManyToOne @JoinColumn(name = "class_id")
    private NpcClass npcClass;

    @ManyToOne @JoinColumn(name = "subclass_id")
    private Subclass subclass;

    @ManyToOne @JoinColumn(name = "gender_id")
    private Gender gender;

    @ManyToOne @JoinColumn(name = "background_id")
    private Background background;

    @Column(name = "character_level", nullable = false)
    private int level = 1;

    @Column(name = "age")
    private Integer age;

    @Column(name = "strength", nullable = false) private int strength;
    @Column(name = "dexterity", nullable = false) private int dexterity;
    @Column(name = "constitution", nullable = false) private int constitution;
    @Column(name = "intelligence", nullable = false) private int intelligence;
    @Column(name = "wisdom", nullable = false) private int wisdom;
    @Column(name = "charisma", nullable = false) private int charisma;

    @Column(name = "max_hit_points")
    private Integer maxHitPoints;

    @Column(name = "current_hit_points")
    private Integer currentHitPoints;

    @Column(name = "temporary_hit_points", nullable = false)
    private int temporaryHitPoints;

    @Column(name = "armor_class")
    private Integer armorClass;

    @Column(name = "speed_feet")
    private Integer speedFeet;

    @Column(name = "initiative_bonus")
    private Integer initiativeBonus;

    @Column(name = "proficiency_bonus")
    private Integer proficiencyBonus;

    @Column(name = "passive_perception")
    private Integer passivePerception;

    @Enumerated(EnumType.STRING)
    @Column(name = "import_source", nullable = false)
    private ImportSource importSource;

    @Column(name = "source_url")
    private String sourceUrl;

    @Column(name = "avatar_url")
    private String avatarUrl;

    @Column(name = "imported_at", nullable = false)
    private Instant importedAt;

    /** Rule system ("DSA 5"); null = D&D 5e. */
    @Column(name = "rule_system")
    private String ruleSystem;

    /** Free character sheet (any rule system); see SheetField. */
    @Convert(converter = SheetFieldsConverter.class)
    @Column(name = "sheet_fields")
    private List<SheetField> sheetFields = List.of();

    /** Notes of the DM about the character (World view). */
    @Column(name = "note_id")
    private Long noteId;

    /** Backstory of the character, a second World note (see PlayerBackstory). */
    @Column(name = "backstory_note_id")
    private Long backstoryNoteId;

    // Text of the note (worldnotes_note). Read only: EntityNoteUpdater writes it.
    @JsonIgnore
    @Formula("(SELECT w.content FROM worldnotes_note w WHERE w.id = note_id)")
    @Setter(AccessLevel.NONE)
    private String notes;

    @OneToMany(mappedBy = "character", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<PlayerCharacterAction> actions = new ArrayList<>();

    @Override
    public void setNoteText(String noteText) {
        this.notes = noteText;
    }

    @Override
    public String noteTitle() {
        return characterName != null ? characterName : "Spieler " + id;
    }

    /**
     * Replaces the imported entries of the action overview. Own entries (custom) stay after them; an imported entry
     * with the same kind and name as before keeps its description. The list instance stays, because Hibernate
     * tracks it (orphan removal).
     */
    public void replaceImportedActions(List<PlayerCharacterAction> imported) {
        // Every name once on the sheet: an own entry with the name of an imported one gives way, its description stays.
        final Map<String, String> descriptions = new HashMap<>();
        actions.stream().sorted(Comparator.comparing(PlayerCharacterAction::isCustom))
                .filter(action -> action.getDescription() != null)
                .forEach(action -> descriptions.putIfAbsent(nameKey(action.getName()), action.getDescription()));
        final Set<String> importedNames = new HashSet<>();
        final List<PlayerCharacterAction> distinctImported = imported.stream()
                .filter(action -> importedNames.add(nameKey(action.getName())))
                .toList();
        final List<PlayerCharacterAction> own = actions.stream()
                .filter(action -> action.isCustom() && !importedNames.contains(nameKey(action.getName())))
                .toList();
        actions.clear();
        distinctImported.forEach(action -> {
            action.setDescription(descriptions.get(nameKey(action.getName())));
            addAction(action);
        });
        own.forEach(this::addAction);
    }

    /** True when another entry of the sheet has this name (case and spaces ignored). */
    public boolean hasOtherActionNamed(String name, PlayerCharacterAction except) {
        final String key = nameKey(name);
        return actions.stream().anyMatch(action -> action != except && nameKey(action.getName()).equals(key));
    }

    /** Adds an entry at the end of the overview. */
    public void addAction(PlayerCharacterAction action) {
        action.setCharacter(this);
        action.setPosition(actions.size());
        actions.add(action);
    }

    private static String nameKey(String name) {
        return name == null ? "" : name.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}
