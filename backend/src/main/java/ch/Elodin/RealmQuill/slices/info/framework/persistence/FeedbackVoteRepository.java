package ch.Elodin.RealmQuill.slices.info.framework.persistence;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface FeedbackVoteRepository extends JpaRepository<FeedbackVote, FeedbackVote.Key> {

    @Query("SELECT new ch.Elodin.RealmQuill.slices.info.framework.persistence.FeedbackVoteCount(v.key.feedbackId, COUNT(v)) "
            + "FROM FeedbackVote v WHERE v.key.feedbackId IN :ids GROUP BY v.key.feedbackId")
    List<FeedbackVoteCount> countByFeedbackIds(@Param("ids") Collection<Long> feedbackIds);

    @Query("SELECT v.key.feedbackId FROM FeedbackVote v WHERE v.key.userId = :userId AND v.key.feedbackId IN :ids")
    List<Long> feedbackIdsVotedBy(@Param("userId") long userId, @Param("ids") Collection<Long> feedbackIds);
}
