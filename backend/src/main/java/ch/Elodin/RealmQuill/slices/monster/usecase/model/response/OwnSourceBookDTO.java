package ch.Elodin.RealmQuill.slices.monster.usecase.model.response;

import ch.Elodin.RealmQuill.slices.monster.entity.OwnSourceBook;

import java.time.Instant;

/** available false: the file is missing (book from a backup), the user uploads it again. */
public record OwnSourceBookDTO(long id, String name, long sizeBytes, Instant createdAt, boolean available) {

    public static OwnSourceBookDTO of(OwnSourceBook book) {
        return new OwnSourceBookDTO(book.getId(), book.getName(), book.getSizeBytes(), book.getCreatedAt(), book.hasFile());
    }
}
