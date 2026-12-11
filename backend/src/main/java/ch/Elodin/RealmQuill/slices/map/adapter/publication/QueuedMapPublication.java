package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.slices.job.usecase.BackgroundJobInteractor;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPublishListener;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationReportDTO;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublishOutcome;

/**
 * Publishing puts the work for the place map into the queue of the background jobs (MapPublicationJob). The job
 * row is part of the publish transaction: no job without live map, no live map without job. A second publication
 * of the same map while its job waits or runs is refused (409), and the map stays a draft.
 */
public class QueuedMapPublication implements MapPublishListener {

    private final BackgroundJobInteractor jobs;

    public QueuedMapPublication(BackgroundJobInteractor jobs) {
        this.jobs = jobs;
    }

    @Override
    public PublishOutcome published(DrawnMap liveMap, PublicationOptions options) {
        if (!options.any()) {
            return PublishOutcome.done(PublicationReportDTO.EMPTY);
        }
        if (liveMap.getPlaceId() == null) {
            return PublishOutcome.done(PublicationReportDTO.note(
                    "Die Karte hat keine Ortschaft: Markierungen, Shops und NPCs entstehen erst mit einer Ortschaft."));
        }
        return PublishOutcome.queued(jobs.submit(MapPublicationJob.KIND, liveMap.getId(),
                new MapPublicationJob.Payload(liveMap.getId(), options)));
    }
}
