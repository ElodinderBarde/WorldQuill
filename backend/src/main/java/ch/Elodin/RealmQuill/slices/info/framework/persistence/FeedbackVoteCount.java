package ch.Elodin.RealmQuill.slices.info.framework.persistence;

/** Result row of FeedbackVoteRepository.countByFeedbackIds. */
public record FeedbackVoteCount(Long feedbackId, Long votes) {
}
