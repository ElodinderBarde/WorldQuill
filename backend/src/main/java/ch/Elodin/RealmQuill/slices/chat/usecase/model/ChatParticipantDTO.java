package ch.Elodin.RealmQuill.slices.chat.usecase.model;

/** historyVisible: sees the public messages from before its join (the DM can reveal them). */
public record ChatParticipantDTO(long id, String name, boolean gameMaster, boolean historyVisible) {
}
