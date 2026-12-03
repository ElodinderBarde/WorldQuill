package ch.Elodin.RealmQuill.slices.info.framework.persistence;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackComment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface FeedbackCommentRepository extends JpaRepository<FeedbackComment, Long> {

    // The author name is part of every comment; the graph avoids one query per comment.
    @EntityGraph(attributePaths = "author")
    List<FeedbackComment> findByFeedbackIdInOrderByCreatedAtAscIdAsc(Collection<Long> feedbackIds);
}
