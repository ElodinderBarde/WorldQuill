package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.transaction.UnitOfWork;
import ch.Elodin.RealmQuill.slices.job.usecase.JobHandler;
import ch.Elodin.RealmQuill.slices.job.usecase.JobProgress;
import ch.Elodin.RealmQuill.slices.map.entity.DrawnMap;
import ch.Elodin.RealmQuill.slices.map.usecase.DrawnMapGateway;
import ch.Elodin.RealmQuill.slices.map.usecase.MapOwnerProvider;
import ch.Elodin.RealmQuill.slices.map.usecase.MapPublication;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationOptions;
import ch.Elodin.RealmQuill.slices.map.usecase.model.PublicationReportDTO;

import java.util.Objects;

/**
 * Background job "publish a map": markers, shops and staff of the building stamps, a few buildings per
 * transaction. Short transactions keep the locks short (autosave, preview), and the progress shows "12 von 40".
 * Repeatable: the links per stamp remember marker, shop and staff, so a restarted job creates nothing twice.
 */
public class MapPublicationJob implements JobHandler<MapPublicationJob.Payload> {

    public static final String KIND = "MAP_PUBLICATION";
    /** Buildings per transaction: the staff of these shops is one batch of the NPC generator. */
    static final int BUILDINGS_PER_STEP = 20;

    /** Payload of the job (JSON in background_job.payload). */
    public record Payload(long mapId, PublicationOptions options) {
    }

    private final DrawnMapGateway maps;
    private final MapOwnerProvider owner;
    private final MapPublication publication;
    private final UnitOfWork unitOfWork;

    public MapPublicationJob(DrawnMapGateway maps, MapOwnerProvider owner, MapPublication publication, UnitOfWork unitOfWork) {
        this.maps = maps;
        this.owner = owner;
        this.publication = publication;
        this.unitOfWork = unitOfWork;
    }

    @Override
    public String kind() {
        return KIND;
    }

    @Override
    public Class<Payload> payloadType() {
        return Payload.class;
    }

    @Override
    public PublicationReportDTO run(Payload payload, JobProgress progress) {
        final MapPublication.PublicationRun run = unitOfWork.inTransaction(
                () -> publication.start(liveMap(payload.mapId()), payload.options()));
        progress.report(run.done(), run.total());
        while (run.hasNext()) {
            unitOfWork.inTransaction(() -> run.publishNext(BUILDINGS_PER_STEP));
            progress.report(run.done(), run.total());
        }
        return unitOfWork.inTransaction(run::finish);
    }

    private DrawnMap liveMap(long mapId) {
        final DrawnMap map = maps.findById(mapId).orElseThrow(() -> new NotFoundException("Karte", mapId));
        if (!Objects.equals(map.getOwnerId(), owner.currentUserId())) {
            throw new ForbiddenException("Diese Karte gehört einem anderen Benutzer.");
        }
        if (map.isDraft()) {
            throw new IllegalArgumentException("Die Karte ist nicht live: Nur eine veröffentlichte Karte erzeugt Markierungen, Shops und NPCs.");
        }
        return map;
    }
}
