package ch.Elodin.RealmQuill.slices.info.framework.persistence;

import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeedbackEntryRepository extends JpaRepository<FeedbackEntry, Long> {

    // The author is part of every row of the list; the graph avoids one query per entry.
    @EntityGraph(attributePaths = "author")
    List<FeedbackEntry> findAllByOrderByCreatedAtDescIdDesc(Pageable page);
}
