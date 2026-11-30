package ch.Elodin.RealmQuill.slices.chat.usecase.model;

import java.time.Instant;
import java.util.List;

/** Message for the clients; recipientIds empty = to all; imageKey: load with the token of the participant. */
public record ChatMessageDTO(long id, long senderId, String senderName, boolean fromGameMaster, String text,
                             String imageKey, List<Long> recipientIds, Instant createdAt) {
}
