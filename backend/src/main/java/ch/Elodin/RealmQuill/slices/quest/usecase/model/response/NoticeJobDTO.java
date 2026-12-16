package ch.Elodin.RealmQuill.slices.quest.usecase.model.response;

/**
 * Nonsense job of the notice board. id null and builtIn true: a job of the application (the user has no own jobs).
 * placeKind null: for every kind of place.
 */
public record NoticeJobDTO(Long id, String placeKind, String title, String text, boolean builtIn) {
}
