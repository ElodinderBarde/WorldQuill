package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.slices.quest.entity.NoticeJobTemplate;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.NoticeJobDTO;
import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class NoticeJobInteractorTest {

    private static final List<DefaultNoticeJobs.Job> DEFAULTS = List.of(
            new DefaultNoticeJobs.Job(null, "Katze vermisst", "Grau und dick."),
            new DefaultNoticeJobs.Job(PlaceKind.VILLAGE, "Huhn mit Meinung", "Berta pickt."));

    private final NoticeJobTemplateGateway templates = mock(NoticeJobTemplateGateway.class);
    private final NoticeJobInteractor interactor = new NoticeJobInteractor(templates, () -> DEFAULTS);
    private final List<NoticeJobTemplate> stored = new ArrayList<>();

    @BeforeEach
    void setUp() {
        when(templates.findAll()).thenAnswer(call -> List.copyOf(stored));
        when(templates.save(any())).thenAnswer(call -> {
            stored.add(call.getArgument(0));
            return call.getArgument(0);
        });
    }

    @Test
    void withoutOwnJobs_theJobsOfTheApplicationAreShown() {
        final List<NoticeJobDTO> jobs = interactor.jobs();

        assertEquals(2, jobs.size());
        assertTrue(jobs.get(0).builtIn());
        assertEquals("VILLAGE", jobs.get(1).placeKind());
    }

    @Test
    void theFirstOwnJob_copiesTheJobsOfTheApplicationFirst() {
        interactor.create(PlaceKind.CITY, " Tauben zählen ", "Jede Taube nur einmal.");

        final List<NoticeJobDTO> jobs = interactor.jobs();
        assertEquals(3, jobs.size());
        assertFalse(jobs.get(0).builtIn());
        assertEquals("Tauben zählen", jobs.get(2).title());
    }

    @Test
    void aJobNeedsTitleAndText_andABattlemapHasNoBoard() {
        assertThrows(IllegalArgumentException.class, () -> new NoticeJobTemplate(null, " ", "Text"));
        assertThrows(IllegalArgumentException.class, () -> new NoticeJobTemplate(null, "Titel", "x".repeat(NoticeJobTemplate.MAX_TEXT_LENGTH + 1)));
        assertThrows(IllegalArgumentException.class, () -> new NoticeJobTemplate(PlaceKind.BATTLEMAP, "Titel", "Text"));
    }

    @Test
    void theJobsOfTheResourceCanBeRead() {
        final List<DefaultNoticeJobs.Job> jobs = new ch.Elodin.RealmQuill.slices.quest.framework.config.JsonDefaultNoticeJobs().jobs();
        assertFalse(jobs.isEmpty());
        jobs.forEach(job -> new NoticeJobTemplate(job.placeKind(), job.title(), job.text()));
    }
}
