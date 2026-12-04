package ch.Elodin.RealmQuill.slices.info.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackComment;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackKind;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackPage;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackCommentDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackEntryDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.InfoTextDTO;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Tab "Info": the operator writes texts (for example "In Arbeit"), every user writes feedback.
 * Moderator = ADMIN; without login (local use) the only user is the operator.
 * A user deletes the own entries and votes for entries of others; a moderator deletes every entry,
 * marks entries as seen and comments on them.
 */
public class InfoInteractor {

    // The page shows the newest entries; older entries stay in the table.
    static final int MAX_LISTED_FEEDBACK = 200;

    private final InfoGateway gateway;
    private final CurrentUserGateway currentUserGateway;
    private final AuthenticationMode authenticationMode;
    private final Clock clock;

    public InfoInteractor(InfoGateway gateway, CurrentUserGateway currentUserGateway,
                          AuthenticationMode authenticationMode, Clock clock) {
        this.gateway = gateway;
        this.currentUserGateway = currentUserGateway;
        this.authenticationMode = authenticationMode;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public InfoTextDTO text(InfoTextKey key) {
        final boolean editable = isModerator(currentUserGateway.currentUser());
        return gateway.findText(key)
                .map(text -> new InfoTextDTO(text.getContent(), text.getUpdatedAt(), editable))
                .orElseGet(() -> new InfoTextDTO("", null, editable));
    }

    @Transactional
    public InfoTextDTO updateText(InfoTextKey key, String content) {
        requireModerator(currentUserGateway.currentUser());
        final String checked = content == null ? "" : content;
        if (checked.length() > InfoText.MAX_CONTENT_LENGTH) {
            throw new IllegalArgumentException("Der Text ist länger als " + InfoText.MAX_CONTENT_LENGTH + " Zeichen.");
        }
        final InfoText text = gateway.findText(key).orElseGet(() -> new InfoText(key));
        text.setContent(checked);
        text.setUpdatedAt(clock.instant());
        final InfoText saved = gateway.saveText(text);
        return new InfoTextDTO(saved.getContent(), saved.getUpdatedAt(), true);
    }

    /** Removes the text; the page then hides a removable text (PATCH_NOTES) for the users. */
    @Transactional
    public void removeText(InfoTextKey key) {
        requireModerator(currentUserGateway.currentUser());
        gateway.deleteText(key);
    }

    @Transactional(readOnly = true)
    public List<FeedbackEntryDTO> feedback() {
        return toDTOs(gateway.newestFeedback(MAX_LISTED_FEEDBACK), currentUserGateway.currentUser());
    }

    /** @param page optional, null = general */
    @Transactional
    public FeedbackEntryDTO addFeedback(FeedbackKind kind, FeedbackPage page, String text) {
        if (kind == null) {
            throw new IllegalArgumentException("Art fehlt (Vorschlag oder Fehler).");
        }
        final AppUser user = currentUserGateway.currentUser();
        final FeedbackEntry entry = new FeedbackEntry();
        entry.setAuthor(user);
        entry.setKind(kind);
        entry.setPage(page);
        entry.setText(checkedText(text, FeedbackEntry.MAX_TEXT_LENGTH));
        entry.setCreatedAt(clock.instant());
        return toDTOs(List.of(gateway.saveFeedback(entry)), user).getFirst();
    }

    @Transactional
    public void deleteFeedback(long id) {
        final FeedbackEntry entry = existingEntry(id);
        if (!mayDelete(entry, currentUserGateway.currentUser())) {
            throw new ForbiddenException("Nur der Verfasser oder ein Administrator löscht diesen Eintrag.");
        }
        gateway.deleteFeedback(entry);
    }

    /** Adds or removes the vote of the current user. Nobody votes for the own entry. */
    @Transactional
    public void vote(long id, boolean voted) {
        final FeedbackEntry entry = existingEntry(id);
        final AppUser user = currentUserGateway.currentUser();
        if (entry.isWrittenBy(user)) {
            throw new ForbiddenException("Eigene Einträge lassen sich nicht bewerten.");
        }
        if (voted) {
            gateway.addVote(id, user.getId());
        } else {
            gateway.removeVote(id, user.getId());
        }
    }

    @Transactional
    public void markSeen(long id, boolean seen) {
        requireModerator(currentUserGateway.currentUser());
        final FeedbackEntry entry = existingEntry(id);
        entry.setSeen(seen);
        gateway.saveFeedback(entry);
    }

    @Transactional
    public FeedbackCommentDTO addComment(long feedbackId, String text) {
        final AppUser user = currentUserGateway.currentUser();
        requireModerator(user);
        existingEntry(feedbackId);
        final FeedbackComment comment = new FeedbackComment();
        comment.setFeedbackId(feedbackId);
        comment.setAuthor(user);
        comment.setText(checkedText(text, FeedbackComment.MAX_TEXT_LENGTH));
        comment.setCreatedAt(clock.instant());
        return toDTO(gateway.saveComment(comment));
    }

    @Transactional
    public void deleteComment(long commentId) {
        requireModerator(currentUserGateway.currentUser());
        gateway.deleteComment(gateway.findComment(commentId)
                .orElseThrow(() -> new NotFoundException("Kommentar", commentId)));
    }

    // Three queries for the whole list: votes, own votes, comments (no query per entry).
    private List<FeedbackEntryDTO> toDTOs(List<FeedbackEntry> entries, AppUser user) {
        final List<Long> ids = entries.stream().map(FeedbackEntry::getId).toList();
        final Map<Long, Long> votes = gateway.voteCounts(ids);
        final Set<Long> ownVotes = gateway.votedBy(user.getId(), ids);
        final Map<Long, List<FeedbackCommentDTO>> comments = gateway.commentsOf(ids).stream()
                .collect(Collectors.groupingBy(FeedbackComment::getFeedbackId,
                        Collectors.mapping(this::toDTO, Collectors.toList())));
        final boolean moderator = isModerator(user);
        return entries.stream().map(entry -> new FeedbackEntryDTO(entry.getId(), entry.getKind().name(),
                        entry.getPage() == null ? null : entry.getPage().name(), entry.getText(),
                        entry.getAuthor().getUsername(), entry.getCreatedAt(), entry.isSeen(),
                        votes.getOrDefault(entry.getId(), 0L), ownVotes.contains(entry.getId()), !entry.isWrittenBy(user),
                        moderator || entry.isWrittenBy(user), moderator, comments.getOrDefault(entry.getId(), List.of()),
                        moderator ? entry.getAuthor().getId() : null))
                .toList();
    }

    private FeedbackCommentDTO toDTO(FeedbackComment comment) {
        return new FeedbackCommentDTO(comment.getId(), comment.getText(), comment.getAuthor().getUsername(),
                comment.getCreatedAt());
    }

    private FeedbackEntry existingEntry(long id) {
        return gateway.findFeedback(id).orElseThrow(() -> new NotFoundException("Eintrag", id));
    }

    private static String checkedText(String text, int maxLength) {
        final String trimmed = text == null ? "" : text.strip();
        if (trimmed.isEmpty() || trimmed.length() > maxLength) {
            throw new IllegalArgumentException("Der Text ist leer oder länger als " + maxLength + " Zeichen.");
        }
        return trimmed;
    }

    private boolean mayDelete(FeedbackEntry entry, AppUser user) {
        return isModerator(user) || entry.isWrittenBy(user);
    }

    private boolean isModerator(AppUser user) {
        return !authenticationMode.isEnforced() || user.getRole() == RoleEnum.ADMIN;
    }

    private void requireModerator(AppUser user) {
        if (!isModerator(user)) {
            throw new ForbiddenException("Nur ein Administrator darf das.");
        }
    }
}
