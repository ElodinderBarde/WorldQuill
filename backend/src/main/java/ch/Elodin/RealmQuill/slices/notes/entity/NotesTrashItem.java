package ch.Elodin.RealmQuill.slices.notes.entity;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Duration;
import java.time.Instant;

/**
 * Deleted free note or folder in the recycle bin. The payload is a JSON snapshot (TrashedNote or TrashedFolder);
 * the restore creates new rows from it.
 */
@Entity
@Table(name = "notes_trash_item")
@Getter
@NoArgsConstructor
public class NotesTrashItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_type", nullable = false, length = 10)
    private TrashItemType itemType;

    @Column(nullable = false)
    private String title;

    @Column(name = "note_count", nullable = false)
    private int noteCount;

    @Column(name = "parent_folder_id")
    private Long parentFolderId;

    @Column(nullable = false, columnDefinition = "MEDIUMTEXT")
    private String payload;

    @Column(name = "deleted_at", nullable = false)
    private Instant deletedAt;

    public NotesTrashItem(AppUser user, TrashItemType itemType, String title, int noteCount, Long parentFolderId,
                          String payload, Instant deletedAt) {
        this.user = user;
        this.itemType = itemType;
        this.title = title;
        this.noteCount = noteCount;
        this.parentFolderId = parentFolderId;
        this.payload = payload;
        this.deletedAt = deletedAt;
    }

    public Instant expiresAt(Duration retention) {
        return deletedAt.plus(retention);
    }
}
