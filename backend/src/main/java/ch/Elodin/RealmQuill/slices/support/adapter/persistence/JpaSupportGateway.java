package ch.Elodin.RealmQuill.slices.support.adapter.persistence;

import ch.Elodin.RealmQuill.slices.support.entity.SupportMessage;
import ch.Elodin.RealmQuill.slices.support.framework.persistence.SupportMessageRepository;
import ch.Elodin.RealmQuill.slices.support.usecase.SupportGateway;
import ch.Elodin.RealmQuill.slices.support.usecase.model.SupportConversationDTO;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Component
public class JpaSupportGateway implements SupportGateway {

    private final SupportMessageRepository messages;

    public JpaSupportGateway(SupportMessageRepository messages) {
        this.messages = messages;
    }

    @Override
    public List<SupportMessage> conversation(long userId, int limit) {
        // Newest first to cut at the limit, then turned around: the conversation reads from old to new.
        final List<SupportMessage> newestFirst = new ArrayList<>(messages.findByUserIdOrderByIdDesc(userId, PageRequest.of(0, limit)));
        Collections.reverse(newestFirst);
        return newestFirst;
    }

    @Override
    public List<SupportConversationDTO> conversations() {
        return messages.conversations();
    }

    @Override
    public SupportMessage save(SupportMessage message) {
        return messages.save(message);
    }

    @Override
    public void markRead(long userId, boolean fromAdmin, Instant readAt) {
        messages.markRead(userId, fromAdmin, readAt);
    }

    @Override
    public long unreadForUser(long userId) {
        return messages.countByUserIdAndFromAdminTrueAndReadAtIsNull(userId);
    }

    @Override
    public long unreadForAdmins() {
        return messages.countByFromAdminFalseAndReadAtIsNull();
    }
}
