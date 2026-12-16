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

    /** Fills an empty guide with the pages of the application; returns the number of new pages. */
    @Transactional
    public int fillIfEmpty() {
        if (pages.count() > 0) {
            return 0;
        }
        final List<GuideTemplate.Page> start = template.pages();
        start.forEach(page -> pages.save(new GuidePage(page.folderPath(), page.title(), page.content(), clock.instant())));
        return start.size();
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
