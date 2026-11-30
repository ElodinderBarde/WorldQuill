package ch.Elodin.RealmQuill.slices.chat.usecase.model;

import java.util.List;

/** Answer of join and of "me": the token only directly after join (and for the DM page). */
public record ChatJoinDTO(String token, long participantId, String participantName, boolean gameMaster,
                          long sessionId, String sessionName, String joinCode, List<ChatParticipantDTO> participants) {
}
