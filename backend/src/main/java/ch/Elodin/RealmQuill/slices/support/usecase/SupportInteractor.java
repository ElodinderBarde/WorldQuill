package ch.Elodin.RealmQuill.slices.support.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.AppUserGateway;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportConversationDTO;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportMessageDTO;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportStatusDTO;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;
import java.util.Objects;

/**
 * Support conversations between the operator and the users, for example a question about a feedback entry.
 * Every user has one conversation with the operator; all admins share the operator side. A user reads and writes only
 * the own conversation; an admin reads and writes every conversation. Without login (local use) the only user is
 * the operator.
 */
public class SupportInteractor {

    // The conversation shows the newest messages; older messages stay in the table.
    static final int MAX_LISTED_MESSAGES = 200;

    private final SupportGateway gateway;
    private final AppUserGateway userGateway;
    private final CurrentUserGateway currentUserGateway;
    private final AuthenticationMode authenticationMode;
    private final Clock clock;

    public SupportInteractor(SupportGateway gateway, AppUserGateway userGateway, CurrentUserGateway currentUserGateway,
                             AuthenticationMode authenticationMode, Clock clock) {
        this.gateway = gateway;
        this.userGateway = userGateway;
        this.currentUserGateway = currentUserGateway;
        this.authenticationMode = authenticationMode;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public SupportStatusDTO status() {
        final AppUser user = currentUserGateway.currentUser();
        final boolean admin = isAdmin(user);
        final long unread = gateway.unreadForUser(user.getId()) + (admin ? gateway.unreadForAdmins() : 0);
        return new SupportStatusDTO(user.getId(), admin, unread);
    }

    @Transactional(readOnly = true)
    public List<SupportConversationDTO> conversations() {
        requireAdmin(currentUserGateway.currentUser());
        return gateway.conversations();
    }

    @Transactional(readOnly = true)
    public List<SupportMessageDTO> messages(long userId) {
        requireAccess(currentUserGateway.currentUser(), userId);
        return gateway.conversation(userId, MAX_LISTED_MESSAGES).stream().map(SupportInteractor::toDto).toList();
    }

    /** The reader opened the conversation: the messages of the other side are read now. */
    @Transactional
    public void markRead(long userId) {
        final AppUser reader = currentUserGateway.currentUser();
        requireAccess(reader, userId);
        gateway.markRead(userId, isOwnConversation(reader, userId), clock.instant());
    }

    /** In the own conversation the user writes to the operator; in another conversation an admin writes to the user. */
    @Transactional
    public SupportMessageDTO write(long userId, String text) {
        final AppUser author = currentUserGateway.currentUser();
        requireAccess(author, userId);
        // 404 for an unknown user, before anything is saved.
        userGateway.getById(userId);
        final SupportMessage message = new SupportMessage();
        message.setUserId(userId);
        message.setAuthor(author);
        message.setFromAdmin(!isOwnConversation(author, userId));
        message.setText(validText(text));
        message.setCreatedAt(clock.instant());
        return toDto(gateway.save(message));
    }

    static String validText(String text) {
        final String trimmed = text == null ? "" : text.strip();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Die Nachricht ist leer.");
        }
        if (trimmed.length() > SupportMessage.MAX_TEXT_LENGTH) {
            throw new IllegalArgumentException("Die Nachricht ist länger als " + SupportMessage.MAX_TEXT_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    private static SupportMessageDTO toDto(SupportMessage message) {
        return new SupportMessageDTO(message.getId(), message.getText(), message.isFromAdmin(),
                message.getAuthor() == null ? null : message.getAuthor().getUsername(), message.getCreatedAt(),
                message.getReadAt() != null);
    }

    private static boolean isOwnConversation(AppUser user, long userId) {
        return Objects.equals(user.getId(), userId);
    }

    private boolean isAdmin(AppUser user) {
        return !authenticationMode.isEnforced() || user.getRole() == RoleEnum.ADMIN;
    }

    private void requireAdmin(AppUser user) {
        if (!isAdmin(user)) {
            throw new ForbiddenException("Nur ein Administrator darf das.");
        }
    }

    private void requireAccess(AppUser user, long userId) {
        if (!isOwnConversation(user, userId) && !isAdmin(user)) {
            throw new ForbiddenException("Das ist nicht deine Unterhaltung.");
        }
    }
}
