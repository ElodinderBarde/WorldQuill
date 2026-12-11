package ch.Elodin.RealmQuill.slices.job.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.slices.job.entity.JobStatus;
import ch.Elodin.RealmQuill.slices.job.framework.JacksonJobPayloadCodec;
import ch.Elodin.RealmQuill.slices.job.usecase.model.JobDTO;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class BackgroundJobInteractorTest {

    private static final String KIND = "MAP_PUBLICATION";
    private static final long MAP_ID = 7L;
    private static final Instant NOW = Instant.parse("2026-12-11T12:00:00Z");

    private final InMemoryBackgroundJobGateway gateway = new InMemoryBackgroundJobGateway();
    private long currentUser = 1L;
    private final BackgroundJobInteractor jobs = new BackgroundJobInteractor(gateway, new JacksonJobPayloadCodec(),
            () -> currentUser, Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void secondJobForTheSameObjectIsRefusedWhileTheFirstWaits() {
        jobs.submit(KIND, MAP_ID, Map.of("mapId", MAP_ID));

        assertThatThrownBy(() -> jobs.submit(KIND, MAP_ID, Map.of("mapId", MAP_ID))).isInstanceOf(ConflictException.class);
    }

    @Test
    void waitingJobShowsItsPlaceInTheQueue() {
        currentUser = 2L;
        jobs.submit(KIND, 1L, Map.of());
        currentUser = 1L;
        final long id = jobs.submit(KIND, MAP_ID, Map.of());

        final JobDTO job = jobs.get(id);

        assertThat(job.status()).isEqualTo(JobStatus.QUEUED);
        assertThat(job.queuePosition()).isEqualTo(2);
    }

    @Test
    void finishedJobReturnsItsResultAsObject() {
        final long id = jobs.submit(KIND, MAP_ID, Map.of());
        gateway.claimNext(NOW);
        gateway.finish(id, "{\"shopsCreated\":3}", NOW);

        final JobDTO job = jobs.get(id);

        assertThat(job.queuePosition()).isNull();
        assertThat(job.result()).isEqualTo(Map.of("shopsCreated", 3));
        assertThat(jobs.recent(KIND, MAP_ID)).extracting(JobDTO::id).containsExactly(id);
    }

    @Test
    void jobsOfOtherUsersStayHidden() {
        final long id = jobs.submit(KIND, MAP_ID, Map.of());
        currentUser = 2L;

        assertThatThrownBy(() -> jobs.get(id)).isInstanceOf(ForbiddenException.class);
        assertThat(jobs.recent(null, null)).isEmpty();
    }

    @Test
    void onlyAFailedJobCanBeRetried() {
        final long id = jobs.submit(KIND, MAP_ID, Map.of());
        assertThatThrownBy(() -> jobs.retry(id)).isInstanceOf(IllegalArgumentException.class);

        gateway.claimNext(NOW);
        gateway.fail(id, "kaputt", NOW);

        assertThat(jobs.retry(id).status()).isEqualTo(JobStatus.QUEUED);
    }
}
