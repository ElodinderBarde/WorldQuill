package ch.Elodin.RealmQuill.slices.notes.usecase.model.trash;

import ch.Elodin.RealmQuill.slices.notes.entity.TrashItemType;

/** Restored note or folder: new id and the folder it is now in. */
public record RestoredItemDTO(TrashItemType itemType, Long id, Long folderId) {
}
