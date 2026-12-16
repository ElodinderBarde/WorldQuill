package ch.Elodin.RealmQuill.slices.admin.usecase.model;

/** Result of a copy of the template account: new or overwritten rows, images, skipped rows. */
public record TemplateCopyDTO(int rows, int images, int skippedRows) {
}
