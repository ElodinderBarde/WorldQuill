package ch.Elodin.RealmQuill.slices.info.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackEntry;
import ch.Elodin.RealmQuill.slices.info.entity.FeedbackKind;
import ch.Elodin.RealmQuill.slices.info.entity.InfoText;
import ch.Elodin.RealmQuill.slices.info.entity.InfoTextKey;
import ch.Elodin.RealmQuill.slices.info.usecase.model.FeedbackEntryDTO;
import ch.Elodin.RealmQuill.slices.info.usecase.model.InfoTextDTO;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;

/**
 * Tab "Info": the operator writes texts (for example "In Arbeit"), every user writes feedback.
 * Moderator = ADMIN; without login (local use) the only user is the operator.
 * A user deletes the own entries, a moderator deletes every entry.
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

    @Transactional(readOnly = true)
    public List<FeedbackEntryDTO> feedback() {
        final AppUser user = currentUserGateway.currentUser();
        return gateway.newestFeedback(MAX_LISTED_FEEDBACK).stream().map(entry -> toDTO(entry, user)).toList();
    }

    @Transactional
    public FeedbackEntryDTO addFeedback(FeedbackKind kind, String text) {
        if (kind == null) {
            throw new IllegalArgumentException("Art fehlt (Vorschlag oder Fehler).");
        }
        final String trimmed = text == null ? "" : text.strip();
        if (trimmed.isEmpty() || trimmed.length() > FeedbackEntry.MAX_TEXT_LENGTH) {
            throw new IllegalArgumentException("Der Text ist leer oder länger als " + FeedbackEntry.MAX_TEXT_LENGTH + " Zeichen.");
        }
        final AppUser user = currentUserGateway.currentUser();
        final FeedbackEntry entry = new FeedbackEntry();
        entry.setAuthor(user);
        entry.setKind(kind);
        entry.setText(trimmed);
        entry.setCreatedAt(clock.instant());
        return toDTO(gateway.saveFeedback(entry), user);
    }

    @Transactional
    public void deleteFeedback(long id) {
        final FeedbackEntry entry = gateway.findFeedback(id).orElseThrow(() -> new NotFoundException("Eintrag", id));
        if (!mayDelete(entry, currentUserGateway.currentUser())) {
            throw new ForbiddenException("Nur der Verfasser oder ein Administrator löscht diesen Eintrag.");
        }
        gateway.deleteFeedback(entry);
    }

    private FeedbackEntryDTO toDTO(FeedbackEntry entry, AppUser user) {
        return new FeedbackEntryDTO(entry.getId(), entry.getKind().name(), entry.getText(),
                entry.getAuthor().getUsername(), entry.getCreatedAt(), mayDelete(entry, user));
    }

    private boolean mayDelete(FeedbackEntry entry, AppUser user) {
        return isModerator(user) || entry.isWrittenBy(user);
    }

    private boolean isModerator(AppUser user) {
        return !authenticationMode.isEnforced() || user.getRole() == RoleEnum.ADMIN;
    }

    private void requireModerator(AppUser user) {
        if (!isModerator(user)) {
            throw new ForbiddenException("Nur ein Administrator ändert diesen Text.");
        }
    }
}
