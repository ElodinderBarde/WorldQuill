package ch.Elodin.RealmQuill.slices.chat.usecase;

import ch.Elodin.RealmQuill.slices.chat.usecase.model.ChatMessageDTO;

import java.util.Collection;

/** Push of new messages to the open connections of the participants (Server-Sent Events). */
public interface ChatNotifier {

    void publish(Collection<Long> participantIds, ChatMessageDTO message);

    /** Tells the connections of one participant that its access changed (see ChatAccessChange). */
    void accessChanged(long participantId, ChatAccessChange change);
}
