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
@Table(name = "worldnotes_note")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WorldNotesNote extends BaseEntity {

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "MEDIUMTEXT")
    private String content = "";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private NoteKind kind = NoteKind.FREE;

    // User
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "folder_id", nullable = true)
    private WorldNotesFolder folder;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = true)
    private WorldNotesCategory category;

    // Links in the note
    @JsonIgnore
    @OneToMany(mappedBy = "note", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WorldNotesLink> links = new ArrayList<>();



}
