package ch.Elodin.RealmQuill.core.usecase.model.request;

/** Request body of every PUT /api/{collection}/{id}/notes: {"notes": "..."}. */
public record NotesUpdateDTO(String notes) {
}
