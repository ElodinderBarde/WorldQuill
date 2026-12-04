package ch.Elodin.RealmQuill.slices.support.entity;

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

/**
 * Message of a support conversation between the operator (all admins) and one user. No tenant: the operator reads
 * the conversations of all users.
 */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "support_message")
public class SupportMessage {

    public static final int MAX_TEXT_LENGTH = 2000;

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The user of the conversation (the side opposite the operator). Plain id: queries group by it. */
    @Column(name = "user_id", nullable = false, updatable = false)
    private Long userId;

    /** Null after the author was deleted. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", updatable = false)
    private AppUser author;

    /** True: an admin wrote it to the user; false: the user wrote it to the operator. */
    @Column(name = "from_admin", nullable = false, updatable = false)
    private boolean fromAdmin;

    @Column(name = "text", nullable = false, length = MAX_TEXT_LENGTH, updatable = false)
    private String text;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /** When the other side read it; null = unread. */
    @Column(name = "read_at")
    private Instant readAt;
}
