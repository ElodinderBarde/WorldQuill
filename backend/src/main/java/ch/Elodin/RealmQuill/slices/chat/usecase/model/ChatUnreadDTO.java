package ch.Elodin.RealmQuill.slices.chat.usecase.model;

/** Unread messages of other participants for the DM in one own open room (at most one page, see ChatInteractor). */
public record ChatUnreadDTO(long sessionId, int unread) {
}
