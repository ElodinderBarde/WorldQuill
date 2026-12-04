package ch.Elodin.RealmQuill.slices.support.usecase;

import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportConversationDTO;

import java.time.Instant;
import java.util.List;

/** Persistence of the support messages. */
public interface SupportGateway {

    /** The newest messages of the conversation, at most limit, oldest first. */
    List<SupportMessage> conversation(long userId, int limit);

    /** One line per user with messages, newest conversation first. */
    List<SupportConversationDTO> conversations();

    SupportMessage save(SupportMessage message);

    /** Marks the unread messages of one side (fromAdmin) in the conversation as read. */
    void markRead(long userId, boolean fromAdmin, Instant readAt);

    /** Unread messages of the admins in the conversation of the user. */
    long unreadForUser(long userId);

    /** Unread messages of all users to the operator. */
    long unreadForAdmins();
}
