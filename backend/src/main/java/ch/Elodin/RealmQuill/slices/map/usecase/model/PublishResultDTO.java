package ch.Elodin.RealmQuill.slices.map.usecase.model;

/**
 * Answer of publishing: the live map and what was created on the place map. publication is null while a background
 * job (jobId, GET /api/jobs/{jobId}) creates markers, shops and NPCs; its result is the report.
 */
public record PublishResultDTO(DrawnMapDTO map, PublicationReportDTO publication, Long jobId) {
}
