package ch.Elodin.RealmQuill.slices.info.usecase.model;

import java.time.Instant;
import java.util.List;

/**
 * page: key of FeedbackPage or null (general). votedByMe / mayVote: vote of the current user; nobody votes for the own entry.
 * mayDelete: the current user wrote the entry or is a moderator. mayModerate: the current user marks it as seen and comments.
 * authorId: only for a moderator (to write to the author, slice support), else null.
 */
public record FeedbackEntryDTO(long id, String kind, String page, String text, String authorName, Instant createdAt,
                               boolean seen, long votes, boolean votedByMe, boolean mayVote, boolean mayDelete,
                               boolean mayModerate, List<FeedbackCommentDTO> comments, Long authorId) {

    public FeedbackEntryDTO {
        comments = List.copyOf(comments);
    }
}
