package ch.Elodin.RealmQuill.slices.support.usecase.model;

import java.time.Instant;

/** Conversation in the list of the operator: user, time of the newest message, unread messages of the user. */
public record SupportConversationDTO(Long userId, String username, Instant lastMessageAt, long unread) {
}
