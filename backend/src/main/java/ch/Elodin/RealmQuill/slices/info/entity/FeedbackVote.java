package ch.Elodin.RealmQuill.slices.info.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Upvote of one user for one feedback entry. */
@Getter @NoArgsConstructor
@Entity @Table(name = "info_feedback_vote")
public class FeedbackVote {

    @EmbeddedId
    private Key key;

    public FeedbackVote(long feedbackId, long userId) {
        this.key = new Key(feedbackId, userId);
    }

    @Embeddable
    public record Key(@Column(name = "feedback_id") Long feedbackId, @Column(name = "user_id") Long userId) {
    }
}
