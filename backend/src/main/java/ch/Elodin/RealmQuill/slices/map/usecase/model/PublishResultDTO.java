package ch.Elodin.RealmQuill.slices.map.usecase.model;

/** Answer of publishing: the live map and what was created on the place map. */
public record PublishResultDTO(DrawnMapDTO map, PublicationReportDTO publication) {
}
