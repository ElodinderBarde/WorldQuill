package ch.Elodin.RealmQuill.slices.map.usecase.model;

/**
 * What publishing started on the place map: a report at once (nothing to do, or no place), or a background job
 * (jobId) whose result is the report.
 */
public record PublishOutcome(PublicationReportDTO report, Long jobId) {

    public static PublishOutcome done(PublicationReportDTO report) {
        return new PublishOutcome(report, null);
    }

    public static PublishOutcome queued(long jobId) {
        return new PublishOutcome(null, jobId);
    }
}
