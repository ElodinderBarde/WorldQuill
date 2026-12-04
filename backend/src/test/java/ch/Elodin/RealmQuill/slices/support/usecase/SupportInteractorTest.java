package ch.Elodin.RealmQuill.slices.support.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportMessageDTO;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportStatusDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SupportInteractorTest {

    private static final Instant NOW = Instant.parse("2026-12-04T12:00:00Z");
    private static final long UNKNOWN_USER_ID = 99L;
    private static final long ANNA_UNREAD = 2L;
    private static final long USERS_UNREAD = 3L;

    private final SupportGateway gateway = mock(SupportGateway.class);
    private final AppUserGateway users = mock(AppUserGateway.class);
    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final AuthenticationMode loginEnforced = () -> true;
    private final SupportInteractor support =
            new SupportInteractor(gateway, users, currentUser, loginEnforced, Clock.fixed(NOW, ZoneOffset.UTC));

    private final AppUser admin = user(1L, "admin", RoleEnum.ADMIN);
    private final AppUser anna = user(2L, "anna", RoleEnum.USER);
    private final AppUser bo = user(3L, "bo", RoleEnum.TESTER);

    @BeforeEach
    void setUp() {
        when(gateway.save(any())).thenAnswer(call -> call.getArgument(0));
        when(users.getById(anna.getId())).thenReturn(anna);
        when(users.getById(admin.getId())).thenReturn(admin);
        when(users.getById(UNKNOWN_USER_ID)).thenThrow(new NotFoundException("Benutzer", UNKNOWN_USER_ID));
    }

    private SupportMessage saved() {
        final ArgumentCaptor<SupportMessage> captor = ArgumentCaptor.forClass(SupportMessage.class);
        verify(gateway).save(captor.capture());
        return captor.getValue();
    }

    @Test
    void theAdminWritesToAUser_theUserAnswersTheOperator() {
        when(currentUser.currentUser()).thenReturn(admin);
        final SupportMessageDTO question = support.write(anna.getId(), "  Welche Seite meinst du? ");

        assertTrue(question.fromAdmin());
        assertEquals("Welche Seite meinst du?", question.text());
        assertEquals(anna.getId(), saved().getUserId());
        assertEquals(NOW, question.createdAt());

        when(currentUser.currentUser()).thenReturn(anna);
        assertFalse(support.write(anna.getId(), "Die Karte").fromAdmin());
    }

    @Test
    void aUserReadsAndWritesOnlyTheOwnConversation() {
        when(currentUser.currentUser()).thenReturn(bo);

        assertThrows(ForbiddenException.class, () -> support.messages(anna.getId()));
        assertThrows(ForbiddenException.class, () -> support.write(anna.getId(), "Hallo"));
        assertThrows(ForbiddenException.class, () -> support.markRead(anna.getId()));
        assertThrows(ForbiddenException.class, support::conversations);
        verify(gateway, never()).save(any());
        verify(gateway, never()).markRead(anyLong(), anyBoolean(), any());
    }

    @Test
    void readingMarksTheMessagesOfTheOtherSide() {
        when(currentUser.currentUser()).thenReturn(anna);
        support.markRead(anna.getId());
        verify(gateway).markRead(anna.getId(), true, NOW);

        when(currentUser.currentUser()).thenReturn(admin);
        support.markRead(anna.getId());
        verify(gateway).markRead(anna.getId(), false, NOW);
    }

    @Test
    void statusCountsTheUnreadMessages_theAdminAlsoThoseOfAllUsers() {
        when(gateway.unreadForUser(anna.getId())).thenReturn(ANNA_UNREAD);
        when(gateway.unreadForAdmins()).thenReturn(USERS_UNREAD);

        when(currentUser.currentUser()).thenReturn(anna);
        assertEquals(new SupportStatusDTO(anna.getId(), false, ANNA_UNREAD), support.status());

        when(currentUser.currentUser()).thenReturn(admin);
        assertEquals(new SupportStatusDTO(admin.getId(), true, USERS_UNREAD), support.status());
    }

    @Test
    void emptyTooLongOrUnknownTarget_isRejected() {
        when(currentUser.currentUser()).thenReturn(admin);

        assertThrows(IllegalArgumentException.class, () -> support.write(anna.getId(), "  "));
        assertThrows(IllegalArgumentException.class,
                () -> support.write(anna.getId(), "x".repeat(SupportMessage.MAX_TEXT_LENGTH + 1)));
        assertThrows(NotFoundException.class, () -> support.write(UNKNOWN_USER_ID, "Hallo"));
        verify(gateway, never()).save(any());
    }

    @Test
    void withoutLoginTheOnlyUserIsTheOperator() {
        final SupportInteractor local =
                new SupportInteractor(gateway, users, currentUser, () -> false, Clock.fixed(NOW, ZoneOffset.UTC));
        when(currentUser.currentUser()).thenReturn(bo);

        assertTrue(local.status().admin());
    }

    private static AppUser user(long id, String name, RoleEnum role) {
        final AppUser user = new AppUser();
        user.setId(id);
        user.setUsername(name);
        user.setRole(role);
        return user;
    }
}
