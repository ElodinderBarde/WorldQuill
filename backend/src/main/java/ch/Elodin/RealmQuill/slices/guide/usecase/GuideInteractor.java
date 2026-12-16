package ch.Elodin.RealmQuill.slices.guide.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.guide.entity.GuideHidden;
import ch.Elodin.RealmQuill.slices.guide.entity.GuidePage;
import ch.Elodin.RealmQuill.slices.guide.usecase.model.GuideOverviewDTO;
import ch.Elodin.RealmQuill.slices.guide.usecase.model.GuidePageDTO;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Guide of the application: one text for all users. Every user reads it and may hide it in his notes tree;
 * only ADMIN edits it (without login, in local use, the only user is the operator, like the texts of "Info").
 */
public class GuideInteractor {

    private static final Comparator<GuidePage> TREE_ORDER =
            Comparator.comparing(GuidePage::getFolderPath).thenComparing(GuidePage::getTitle);

    private final GuidePageGateway pages;
    private final GuideHiddenGateway hidden;
    private final GuideTemplate template;
    private final CurrentUserGateway currentUser;
    private final AuthenticationMode authenticationMode;
    private final Clock clock;

    public GuideInteractor(GuidePageGateway pages, GuideHiddenGateway hidden, GuideTemplate template,
                           CurrentUserGateway currentUser, AuthenticationMode authenticationMode, Clock clock) {
        this.pages = pages;
        this.hidden = hidden;
        this.template = template;
        this.currentUser = currentUser;
        this.authenticationMode = authenticationMode;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public GuideOverviewDTO overview() {
        final List<GuidePageDTO> tree = pages.findAll().stream().sorted(TREE_ORDER).map(GuidePageDTO::withoutContent).toList();
        return new GuideOverviewDTO(tree, !hidden.findAll().isEmpty(), isEditor(currentUser.currentUser()));
    }

    @Transactional(readOnly = true)
    public GuidePageDTO page(long id) {
        return GuidePageDTO.of(pages.getById(id));
    }

    /** A wiki link [[Titel]]: the page with this title; with two equal titles the one nearest to the top. */
    @Transactional(readOnly = true)
    public GuidePageDTO pageByTitle(String title) {
        return pages.findByTitle(title == null ? "" : title.trim()).stream()
                .min(Comparator.comparingInt((GuidePage page) -> depthOf(page.getFolderPath())).thenComparing(GuidePage::getFolderPath))
                .map(GuidePageDTO::of)
                .orElseThrow(() -> new NotFoundException("Guide-Seite", title));
    }

    @Transactional
    public GuidePageDTO create(String folderPath, String title, String content) {
        requireEditor();
        return GuidePageDTO.of(pages.save(new GuidePage(folderPath, title, content, clock.instant())));
    }

    @Transactional
    public GuidePageDTO update(long id, String folderPath, String title, String content) {
        requireEditor();
        final GuidePage page = pages.getById(id);
        page.change(folderPath, title, content, clock.instant());
        return GuidePageDTO.of(pages.save(page));
    }

    @Transactional
    public void delete(long id) {
        requireEditor();
        pages.findById(id).ifPresent(pages::delete);
    }

    /** Hides the guide in the notes tree of the current user, or shows it again. */
    @Transactional
    public void setHidden(boolean hide) {
        final List<GuideHidden> marks = hidden.findAll();
        if (hide && marks.isEmpty()) {
            hidden.save(new GuideHidden());
        }
        if (!hide) {
            marks.forEach(hidden::delete);
        }
    }

    /** Result of syncTemplate: new pages, pages with a new text and pages the template no longer has. */
    public record TemplateSync(int created, int updated, int removed) {
    }

    /**
     * Brings the guide to the template of the application: a missing page is added, a page nobody changed in the
     * application takes the new text, and a page the template no longer has (renamed or removed) goes, unless
     * somebody changed it in the application. Pages changed or written in the application stay as they are.
     */
    @Transactional
    public TemplateSync syncTemplate() {
        final Map<String, GuidePage> existing = pages.findAll().stream()
                .collect(Collectors.toMap(page -> keyOf(page.getFolderPath(), page.getTitle()), Function.identity()));
        int created = 0;
        int updated = 0;
        for (final GuideTemplate.Page entry : template.pages()) {
            final GuidePage page = existing.remove(keyOf(GuidePage.normalizedPath(entry.folderPath()), entry.title().trim()));
            if (page == null) {
                pages.save(GuidePage.fromTemplate(entry.folderPath(), entry.title(), entry.content(), clock.instant()));
                ++created;
            } else if (page.isUnchangedTemplate() && page.isOlderThan(entry.content())) {
                page.takeTemplate(entry.content(), clock.instant());
                pages.save(page);
                ++updated;
            }
        }
        // What is left in existing is not in the template.
        final List<GuidePage> outdated = existing.values().stream().filter(GuidePage::isUnchangedTemplate).toList();
        outdated.forEach(pages::delete);
        return new TemplateSync(created, updated, outdated.size());
    }

    private static String keyOf(String folderPath, String title) {
        return folderPath + GuidePage.SEPARATOR + title;
    }

    private void requireEditor() {
        if (!isEditor(currentUser.currentUser())) {
            throw new ForbiddenException("Nur der Betreiber bearbeitet den Guide.");
        }
    }

    private boolean isEditor(AppUser user) {
        return !authenticationMode.isEnforced() || user.getRole() == RoleEnum.ADMIN;
    }

    private static int depthOf(String folderPath) {
        return folderPath.isEmpty() ? 0 : folderPath.split(GuidePage.SEPARATOR).length;
    }
}
