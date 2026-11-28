package ch.Elodin.RealmQuill.slices.notes.usecase;

/** Converts the snapshots of the recycle bin (TrashedNote, TrashedFolder) to text and back. */
public interface TrashPayloadCodec {

    String write(Object snapshot);

    <T> T read(String payload, Class<T> type);
}
