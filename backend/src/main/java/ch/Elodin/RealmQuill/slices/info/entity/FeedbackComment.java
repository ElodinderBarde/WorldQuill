package ch.Elodin.RealmQuill.slices.info.entity;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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

/** Answer of the operator to a feedback entry. Visible for all users. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "info_feedback_comment")
public class FeedbackComment {

    public static final int MAX_TEXT_LENGTH = 2000;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Plain id: the list loads the comments of many entries in one query and groups them by this value.
    @Column(name = "feedback_id", nullable = false, updatable = false)
    private Long feedbackId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false, updatable = false)
    private AppUser author;

    @Column(name = "text", nullable = false, length = MAX_TEXT_LENGTH)
    private String text;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
