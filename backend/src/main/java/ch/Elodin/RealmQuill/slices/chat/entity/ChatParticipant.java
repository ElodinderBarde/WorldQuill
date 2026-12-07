package ch.Elodin.RealmQuill.slices.chat.entity;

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

/** Player or DM in a chat room; the token is stored only as hash. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "chat_participant")
public class ChatParticipant {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private ChatSession session;

    @Column(nullable = false, length = 40)
    private String name;

    @Column(name = "token_hash", nullable = false, length = 64)
    private String tokenHash;

    @Column(name = "game_master", nullable = false)
    private boolean gameMaster;

    /** Start of the visible public messages without revealed history; a new join after a removal sets it anew. */
    @Column(name = "joined_at", nullable = false)
    private Instant joinedAt;

    /** Left or removed: the token is invalid and the name is free. */
    @Column(name = "left_at")
    private Instant leftAt;

    @Column(nullable = false)
    private boolean removed;

    /** Sees the public messages from before joinedAt (revealed by the DM). */
    @Column(name = "history_visible", nullable = false)
    private boolean historyVisible;

    @Column(name = "last_read_message_id", nullable = false)
    private long lastReadMessageId;

    public boolean isActive() {
        return leftAt == null;
    }
}
