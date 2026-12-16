package ch.Elodin.RealmQuill.slices.notes.usecase;

/** Port: checks whether a text of the user embeds an image (notes, notes of entities, notes in the trash). */
public interface NoteImageReferences {

    boolean isReferenced(long ownerId, String fileName);
}
