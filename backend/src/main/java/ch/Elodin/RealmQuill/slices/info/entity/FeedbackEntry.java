package ch.Elodin.RealmQuill.slices.info.entity;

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
import lombok.Setter;

import java.time.Instant;

/** Suggestion or bug report of a user. Visible for all users, therefore without tenant. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "info_feedback")
public class FeedbackEntry {

    public static final int MAX_TEXT_LENGTH = 2000;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false, updatable = false)
    private AppUser author;

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 20)
    private FeedbackKind kind;

    // null = general, not about one page
    @Enumerated(EnumType.STRING)
    @Column(name = "page", length = 30)
    private FeedbackPage page;

    @Column(name = "text", nullable = false, length = MAX_TEXT_LENGTH)
    private String text;

    // Set by the operator: the entry was read. All users see the flag.
    @Column(name = "seen", nullable = false)
    private boolean seen;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public boolean isWrittenBy(AppUser user) {
        return author != null && author.getId() != null && author.getId().equals(user.getId());
    }
}
