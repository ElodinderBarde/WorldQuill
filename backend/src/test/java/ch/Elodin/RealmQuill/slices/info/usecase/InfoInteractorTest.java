package ch.Elodin.RealmQuill.slices.info.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackKind;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackEntryDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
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

        final FeedbackEntryDTO added = info.addFeedback(FeedbackKind.BUG, "  Karte lädt nicht  ");

        assertEquals("Karte lädt nicht", added.text());
        assertEquals("anna", added.authorName());
        assertEquals(NOW, added.createdAt());
        assertTrue(added.mayDelete());
    }

    @Test
    void emptyOrTooLongFeedback_andMissingKind_areRejected() {
        when(currentUser.currentUser()).thenReturn(anna);
        final String tooLong = "x".repeat(FeedbackEntry.MAX_TEXT_LENGTH + 1);

        assertThrows(IllegalArgumentException.class, () -> info.addFeedback(FeedbackKind.BUG, "   "));
        assertThrows(IllegalArgumentException.class, () -> info.addFeedback(FeedbackKind.SUGGESTION, tooLong));
        assertThrows(IllegalArgumentException.class, () -> info.addFeedback(null, "Text"));
        verify(gateway, never()).saveFeedback(any());
    }

    @Test
    void anotherUser_mayNotDelete_theAdminMay() {
        final FeedbackEntry entry = entry(7L, anna);
        when(gateway.findFeedback(7L)).thenReturn(Optional.of(entry));
        when(gateway.newestFeedback(InfoInteractor.MAX_LISTED_FEEDBACK)).thenReturn(List.of(entry));

        when(currentUser.currentUser()).thenReturn(bo);
        assertFalse(info.feedback().getFirst().mayDelete());
        assertThrows(ForbiddenException.class, () -> info.deleteFeedback(7L));
        verify(gateway, never()).deleteFeedback(any());

        when(currentUser.currentUser()).thenReturn(admin);
        assertTrue(info.feedback().getFirst().mayDelete());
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
    void tooLongText_isRejected() {
        when(currentUser.currentUser()).thenReturn(admin);
        final String tooLong = "x".repeat(InfoText.MAX_CONTENT_LENGTH + 1);

        assertThrows(IllegalArgumentException.class, () -> info.updateText(InfoTextKey.IN_WORK, tooLong));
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
}
