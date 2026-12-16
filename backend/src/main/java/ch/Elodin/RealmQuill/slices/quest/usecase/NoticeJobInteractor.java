package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.quest.entity.NoticeJobTemplate;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.NoticeJobDTO;
import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Nonsense jobs of the notice board, per kind of place. Without own jobs the user sees the jobs of the application;
 * the first change copies them into his own list, so that he edits a complete list.
 */
public class NoticeJobInteractor {

    private final NoticeJobTemplateGateway templates;
    private final DefaultNoticeJobs defaults;

    public NoticeJobInteractor(NoticeJobTemplateGateway templates, DefaultNoticeJobs defaults) {
        this.templates = templates;
        this.defaults = defaults;
    }

    /** Own jobs, or the jobs of the application while the user has none. */
    @Transactional(readOnly = true)
    public List<NoticeJobDTO> jobs() {
        final List<NoticeJobTemplate> own = templates.findAll();
        if (own.isEmpty()) {
            return defaults.jobs().stream()
                    .map(job -> new NoticeJobDTO(null, kindName(job.placeKind()), job.title(), job.text(), true)).toList();
        }
        return own.stream().map(NoticeJobInteractor::toDto).toList();
    }

    @Transactional
    public NoticeJobDTO create(PlaceKind placeKind, String title, String text) {
        adoptDefaultsIfNone();
        return toDto(templates.save(new NoticeJobTemplate(placeKind, title, text)));
    }

    @Transactional
    public NoticeJobDTO update(long id, PlaceKind placeKind, String title, String text) {
        final NoticeJobTemplate template = templates.findById(id).orElseThrow(() -> new NotFoundException("Aushang", id));
        template.change(placeKind, title, text);
        return toDto(templates.save(template));
    }

    @Transactional
    public void delete(long id) {
        templates.findById(id).ifPresent(templates::delete);
    }

    /** Copies the jobs of the application into the own list (only when the list is empty). */
    @Transactional
    public List<NoticeJobDTO> adoptDefaults() {
        adoptDefaultsIfNone();
        return jobs();
    }

    private void adoptDefaultsIfNone() {
        if (!templates.findAll().isEmpty()) {
            return;
        }
        defaults.jobs().forEach(job -> templates.save(new NoticeJobTemplate(job.placeKind(), job.title(), job.text())));
    }

    private static NoticeJobDTO toDto(NoticeJobTemplate template) {
        return new NoticeJobDTO(template.getId(), kindName(template.getPlaceKind()), template.getTitle(), template.getText(), false);
    }

    private static String kindName(PlaceKind kind) {
        return kind == null ? null : kind.name();
    }
}
