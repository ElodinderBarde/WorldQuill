package ch.Elodin.RealmQuill.slices.info.usecase.model;

import java.time.Instant;

/** updatedAt is null while nobody wrote the text; editable: the current user is a moderator. */
public record InfoTextDTO(String content, Instant updatedAt, boolean editable) {
}
