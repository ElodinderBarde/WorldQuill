package ch.Elodin.RealmQuill.slices.notes.entity;

import ch.Elodin.RealmQuill.core.entity.BaseEntity;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "worldnotes_folder")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WorldNotesFolder extends BaseEntity {

    @Column(nullable = true)
    private String name;

    // User
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    // Belongs to a category
    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "category_id", nullable = true )
    private WorldNotesCategory category;

    // Notes inside the folder
    @OneToMany(mappedBy = "folder", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WorldNotesNote> notes = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "parent_id")
    @JsonIgnore
    private WorldNotesFolder parentFolder;

    @OneToMany(mappedBy = "parentFolder", cascade =  CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<WorldNotesFolder> children = new ArrayList<>();

    /**
     * Faction (World tree) of a top folder without parent; null for all other folders. Only the id: the notes slice
     * does not know the World entities; the database checks the reference.
     */
    @Column(name = "faction_id")
    private Integer factionId;

}
