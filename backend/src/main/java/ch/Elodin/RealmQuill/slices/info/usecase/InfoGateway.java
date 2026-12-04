package ch.Elodin.RealmQuill.slices.info.usecase;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackComment;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/** Persistence of the tab "Info". */
public interface InfoGateway {

    Optional<InfoText> findText(InfoTextKey key);

    InfoText saveText(InfoText text);

    void deleteText(InfoTextKey key);

    /** The newest entries first, at most limit entries. */
    List<FeedbackEntry> newestFeedback(int limit);

    Optional<FeedbackEntry> findFeedback(long id);

    FeedbackEntry saveFeedback(FeedbackEntry entry);

    /** Deletes the votes and comments of the entry too. */
    void deleteFeedback(FeedbackEntry entry);

    /** Number of votes per entry; entries without votes are missing in the map. */
    Map<Long, Long> voteCounts(Collection<Long> feedbackIds);

    /** The entries among feedbackIds that the user voted for. */
    Set<Long> votedBy(long userId, Collection<Long> feedbackIds);

    /** No effect when the vote exists. */
    void addVote(long feedbackId, long userId);

    /** No effect when there is no vote. */
    void removeVote(long feedbackId, long userId);

    /** Comments of the entries, oldest first. */
    List<FeedbackComment> commentsOf(Collection<Long> feedbackIds);

    Optional<FeedbackComment> findComment(long id);

    FeedbackComment saveComment(FeedbackComment comment);

    void deleteComment(FeedbackComment comment);
}
