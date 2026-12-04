package ch.Elodin.RealmQuill.slices.info.adapter.persistence;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackComment;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackVote;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.framework.persistence.FeedbackCommentRepository;
import ch.Elodin.RealmQuill.slices.info.framework.persistence.FeedbackEntryRepository;
import ch.Elodin.RealmQuill.slices.info.framework.persistence.FeedbackVoteCount;
import ch.Elodin.RealmQuill.slices.info.framework.persistence.FeedbackVoteRepository;
import ch.Elodin.RealmQuill.slices.info.framework.persistence.InfoTextRepository;
import ch.Elodin.RealmQuill.slices.info.usecase.InfoGateway;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class JpaInfoGateway implements InfoGateway {

    private final InfoTextRepository texts;
    private final FeedbackEntryRepository feedback;
    private final FeedbackVoteRepository votes;
    private final FeedbackCommentRepository comments;

    public JpaInfoGateway(InfoTextRepository texts, FeedbackEntryRepository feedback, FeedbackVoteRepository votes,
                          FeedbackCommentRepository comments) {
        this.texts = texts;
        this.feedback = feedback;
        this.votes = votes;
        this.comments = comments;
    }

    @Override
    public Optional<InfoText> findText(InfoTextKey key) {
        return texts.findById(key);
    }

    @Override
    public InfoText saveText(InfoText text) {
        return texts.save(text);
    }

    @Override
    public void deleteText(InfoTextKey key) {
        texts.deleteById(key);
    }

    @Override
    public List<FeedbackEntry> newestFeedback(int limit) {
        return feedback.findAllByOrderByCreatedAtDescIdDesc(PageRequest.of(0, limit));
    }

    @Override
    public Optional<FeedbackEntry> findFeedback(long id) {
        return feedback.findById(id);
    }

    @Override
    public FeedbackEntry saveFeedback(FeedbackEntry entry) {
        return feedback.save(entry);
    }

    // Votes and comments go with the entry through ON DELETE CASCADE (V40).
    @Override
    public void deleteFeedback(FeedbackEntry entry) {
        feedback.delete(entry);
    }

    @Override
    public Map<Long, Long> voteCounts(Collection<Long> feedbackIds) {
        if (feedbackIds.isEmpty()) {
            return Map.of();
        }
        return votes.countByFeedbackIds(feedbackIds).stream()
                .collect(Collectors.toMap(FeedbackVoteCount::feedbackId, FeedbackVoteCount::votes));
    }

    @Override
    public Set<Long> votedBy(long userId, Collection<Long> feedbackIds) {
        return feedbackIds.isEmpty() ? Set.of() : new HashSet<>(votes.feedbackIdsVotedBy(userId, feedbackIds));
    }

    @Override
    public void addVote(long feedbackId, long userId) {
        final FeedbackVote vote = new FeedbackVote(feedbackId, userId);
        if (!votes.existsById(vote.getKey())) {
            votes.save(vote);
        }
    }

    @Override
    public void removeVote(long feedbackId, long userId) {
        votes.deleteById(new FeedbackVote.Key(feedbackId, userId));
    }

    @Override
    public List<FeedbackComment> commentsOf(Collection<Long> feedbackIds) {
        return feedbackIds.isEmpty() ? List.of() : comments.findByFeedbackIdInOrderByCreatedAtAscIdAsc(feedbackIds);
    }

    @Override
    public Optional<FeedbackComment> findComment(long id) {
        return comments.findById(id);
    }

    @Override
    public FeedbackComment saveComment(FeedbackComment comment) {
        return comments.save(comment);
    }

    @Override
    public void deleteComment(FeedbackComment comment) {
        comments.delete(comment);
    }
}
