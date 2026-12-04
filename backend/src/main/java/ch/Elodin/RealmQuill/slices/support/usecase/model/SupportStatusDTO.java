package ch.Elodin.RealmQuill.slices.support.usecase.model;

/**
 * State for the navigation: userId names the own conversation; admin: the user answers for the operator;
 * unread: messages the user has not read (for an admin also the unread messages of all users).
 */
public record SupportStatusDTO(Long userId, boolean admin, long unread) {
}
