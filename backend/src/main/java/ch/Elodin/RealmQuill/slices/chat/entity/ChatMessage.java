package ch.Elodin.RealmQuill.slices.chat.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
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
import java.util.HashSet;
import java.util.Set;

/** Message with text and/or image; without recipients it goes to all participants of the room. */
@Getter @Setter @NoArgsConstructor
@Entity @Table(name = "chat_message")
public class ChatMessage {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "session_id", nullable = false)
    private Long sessionId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "sender_id", nullable = false)
    private ChatParticipant sender;

    @Column(length = 2000)
    private String text;

    @Column(name = "image_key", length = 100)
    private String imageKey;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "chat_message_recipient", joinColumns = @JoinColumn(name = "message_id"))
    @Column(name = "participant_id")
    private Set<Long> recipientIds = new HashSet<>();

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    /** Visible for the sender, for all when there are no recipients, else for the recipients. */
    public boolean isVisibleFor(long participantId) {
        return recipientIds.isEmpty() || recipientIds.contains(participantId) || sender.getId() == participantId;
    }

    /** As isVisibleFor(id), and messages from before the join only with history revealed by the DM. */
    public boolean isVisibleFor(ChatParticipant participant) {
        return isVisibleFor(participant.getId())
                && (participant.isHistoryVisible() || !createdAt.isBefore(participant.getJoinedAt()));
    }
}
