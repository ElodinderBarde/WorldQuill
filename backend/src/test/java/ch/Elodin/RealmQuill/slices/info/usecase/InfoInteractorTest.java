package ch.Elodin.RealmQuill.slices.info.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackComment;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackKind;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackPage;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackCommentDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackEntryDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class InfoInteractorTest {

    private static final Instant NOW = Instant.parse("2026-12-02T12:00:00Z");

    private final InfoGateway gateway = mock(InfoGateway.class);
    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final AuthenticationMode loginEnforced = () -> true;
    private final InfoInteractor info = new InfoInteractor(gateway, currentUser, loginEnforced, Clock.fixed(NOW, ZoneOffset.UTC));

    private final AppUser anna = user(2L, "anna", RoleEnum.USER);
    private final AppUser bo = user(3L, "bo", RoleEnum.USER);
    private final AppUser admin = user(1L, "admin", RoleEnum.ADMIN);

    @BeforeEach
    void setUp() {
        // The database assigns the id (AUTO_INCREMENT).
        when(gateway.saveFeedback(any())).thenAnswer(call -> {
            final FeedbackEntry entry = call.getArgument(0);
            entry.setId(1L);
            return entry;
        });
        when(gateway.saveText(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void feedbackIsTrimmed_andTheAuthorMayDeleteIt() {
        when(currentUser.currentUser()).thenReturn(anna);

        final FeedbackEntryDTO added = info.addFeedback(FeedbackKind.BUG, FeedbackPage.MAP, "  Karte lädt nicht  ");

        assertEquals("Karte lädt nicht", added.text());
        assertEquals("anna", added.authorName());
        assertEquals(NOW, added.createdAt());
        assertEquals("MAP", added.page());
        assertTrue(added.mayDelete());
        assertFalse(added.mayVote(), "nobody votes for the own entry");
        assertFalse(added.mayModerate());
    }

    @Test
    void emptyOrTooLongFeedback_andMissingKind_areRejected() {
        when(currentUser.currentUser()).thenReturn(anna);
        final String tooLong = "x".repeat(FeedbackEntry.MAX_TEXT_LENGTH + 1);

        assertThrows(IllegalArgumentException.class, () -> info.addFeedback(FeedbackKind.BUG, null, "   "));
        assertThrows(IllegalArgumentException.class, () -> info.addFeedback(FeedbackKind.SUGGESTION, null, tooLong));
        assertThrows(IllegalArgumentException.class, () -> info.addFeedback(null, null, "Text"));
        verify(gateway, never()).saveFeedback(any());
    }

    @Test
    void anotherUser_mayNotDelete_theAdminMay() {
        final FeedbackEntry entry = entry(7L, anna);
        when(gateway.findFeedback(7L)).thenReturn(Optional.of(entry));
        when(gateway.newestFeedback(InfoInteractor.MAX_LISTED_FEEDBACK)).thenReturn(List.of(entry));

        when(currentUser.currentUser()).thenReturn(bo);
        assertFalse(info.feedback().getFirst().mayDelete());
        assertNull(info.feedback().getFirst().authorId(), "only the operator sees the id of the author");
        assertThrows(ForbiddenException.class, () -> info.deleteFeedback(7L));
        verify(gateway, never()).deleteFeedback(any());

        when(currentUser.currentUser()).thenReturn(admin);
        assertTrue(info.feedback().getFirst().mayDelete());
        assertEquals(anna.getId(), info.feedback().getFirst().authorId());
        info.deleteFeedback(7L);
        verify(gateway).deleteFeedback(entry);
    }

    @Test
    void onlyTheAdminChangesTheText_withoutLoginTheOperatorDoes() {
        when(gateway.findText(InfoTextKey.IN_WORK)).thenReturn(Optional.empty());

        when(currentUser.currentUser()).thenReturn(anna);
        assertFalse(info.text(InfoTextKey.IN_WORK).editable());
        assertThrows(ForbiddenException.class, () -> info.updateText(InfoTextKey.IN_WORK, "Neu"));

        when(currentUser.currentUser()).thenReturn(admin);
        assertEquals(NOW, info.updateText(InfoTextKey.IN_WORK, "- Karten").updatedAt());

        final InfoInteractor local = new InfoInteractor(gateway, currentUser, () -> false, Clock.fixed(NOW, ZoneOffset.UTC));
        when(currentUser.currentUser()).thenReturn(anna);
        assertTrue(local.text(InfoTextKey.IN_WORK).editable());
    }

    @Test
    void onlyTheAdminRemovesTheText() {
        when(currentUser.currentUser()).thenReturn(anna);
        assertThrows(ForbiddenException.class, () -> info.removeText(InfoTextKey.PATCH_NOTES));
        verify(gateway, never()).deleteText(any());

        when(currentUser.currentUser()).thenReturn(admin);
        info.removeText(InfoTextKey.PATCH_NOTES);
        verify(gateway).deleteText(InfoTextKey.PATCH_NOTES);
    }

    @Test
    void tooLongText_isRejected() {
        when(currentUser.currentUser()).thenReturn(admin);
        final String tooLong = "x".repeat(InfoText.MAX_CONTENT_LENGTH + 1);

        assertThrows(IllegalArgumentException.class, () -> info.updateText(InfoTextKey.IN_WORK, tooLong));
    }

    @Test
    void theListShowsVotes_theOwnVote_andComments() {
        final FeedbackEntry entry = entry(7L, anna);
        when(gateway.newestFeedback(InfoInteractor.MAX_LISTED_FEEDBACK)).thenReturn(List.of(entry));
        when(gateway.voteCounts(List.of(7L))).thenReturn(Map.of(7L, 3L));
        when(gateway.votedBy(bo.getId(), List.of(7L))).thenReturn(Set.of(7L));
        when(gateway.commentsOf(List.of(7L))).thenReturn(List.of(comment(20L, 7L, "Ist geplant.")));
        when(currentUser.currentUser()).thenReturn(bo);

        final FeedbackEntryDTO listed = info.feedback().getFirst();

        assertEquals(3L, listed.votes());
        assertTrue(listed.votedByMe());
        assertTrue(listed.mayVote());
        assertEquals(List.of(new FeedbackCommentDTO(20L, "Ist geplant.", "admin", NOW)), listed.comments());
    }

    @Test
    void aUserVotesForEntriesOfOthers_notForTheOwnEntry() {
        when(gateway.findFeedback(7L)).thenReturn(Optional.of(entry(7L, anna)));

        when(currentUser.currentUser()).thenReturn(bo);
        info.vote(7L, true);
        info.vote(7L, false);
        verify(gateway).addVote(7L, bo.getId());
        verify(gateway).removeVote(7L, bo.getId());

        when(currentUser.currentUser()).thenReturn(anna);
        assertThrows(ForbiddenException.class, () -> info.vote(7L, true));
        verify(gateway, never()).addVote(7L, anna.getId());
    }

    @Test
    void onlyTheAdminMarksAnEntryAsSeen() {
        final FeedbackEntry entry = entry(7L, anna);
        when(gateway.findFeedback(7L)).thenReturn(Optional.of(entry));

        when(currentUser.currentUser()).thenReturn(anna);
        assertThrows(ForbiddenException.class, () -> info.markSeen(7L, true));
        assertFalse(entry.isSeen());

        when(currentUser.currentUser()).thenReturn(admin);
        info.markSeen(7L, true);
        assertTrue(entry.isSeen());
        verify(gateway).saveFeedback(entry);
    }

    @Test
    void onlyTheAdminComments_andDeletesComments() {
        when(gateway.findFeedback(7L)).thenReturn(Optional.of(entry(7L, anna)));
        when(gateway.saveComment(any())).thenAnswer(call -> {
            final FeedbackComment comment = call.getArgument(0);
            comment.setId(20L);
            return comment;
        });
        final FeedbackComment existing = comment(21L, 7L, "Alt");
        when(gateway.findComment(21L)).thenReturn(Optional.of(existing));

        when(currentUser.currentUser()).thenReturn(anna);
        assertThrows(ForbiddenException.class, () -> info.addComment(7L, "Ich auch"));
        assertThrows(ForbiddenException.class, () -> info.deleteComment(21L));
        verify(gateway, never()).saveComment(any());
        verify(gateway, never()).deleteComment(any());

        when(currentUser.currentUser()).thenReturn(admin);
        assertEquals(new FeedbackCommentDTO(20L, "Erledigt", "admin", NOW), info.addComment(7L, "  Erledigt "));
        assertThrows(IllegalArgumentException.class, () -> info.addComment(7L, " "));
        info.deleteComment(21L);
        verify(gateway).deleteComment(existing);
    }

    @Test
    void commentOnAMissingEntry_isNotFound() {
        when(currentUser.currentUser()).thenReturn(admin);
        when(gateway.findFeedback(anyLong())).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> info.addComment(404L, "Text"));
    }

    private static AppUser user(long id, String name, RoleEnum role) {
        final AppUser user = new AppUser();
        user.setId(id);
        user.setUsername(name);
        user.setRole(role);
        return user;
    }

    private static FeedbackEntry entry(long id, AppUser author) {
        final FeedbackEntry entry = new FeedbackEntry();
        entry.setId(id);
        entry.setAuthor(author);
        entry.setKind(FeedbackKind.SUGGESTION);
        entry.setText("Mehr Karten");
        entry.setCreatedAt(NOW);
        return entry;
    }

    private FeedbackComment comment(long id, long feedbackId, String text) {
        final FeedbackComment comment = new FeedbackComment();
        comment.setId(id);
        comment.setFeedbackId(feedbackId);
        comment.setAuthor(admin);
        comment.setText(text);
        comment.setCreatedAt(NOW);
        return comment;
    }
}
