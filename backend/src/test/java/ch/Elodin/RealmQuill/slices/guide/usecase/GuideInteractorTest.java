package ch.Elodin.RealmQuill.slices.guide.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.security.AuthenticationMode;
import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.entity.RoleEnum;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.guide.entity.GuideHidden;
import ch.Elodin.RealmQuill.slices.guide.entity.GuidePage;
import ch.Elodin.RealmQuill.slices.guide.framework.config.ResourceGuideTemplate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GuideInteractorTest {

    private static final Instant NOW = Instant.parse("2026-12-16T10:00:00Z");

    private final GuidePageGateway pages = mock(GuidePageGateway.class);
    private final GuideHiddenGateway hidden = mock(GuideHiddenGateway.class);
    private final CurrentUserGateway currentUser = mock(CurrentUserGateway.class);
    private final AuthenticationMode enforced = () -> true;
    private final AppUser user = mock(AppUser.class);
    private final List<GuidePage> stored = new ArrayList<>();
    private final List<GuideHidden> marks = new ArrayList<>();
    private GuideInteractor interactor;

    @BeforeEach
    void setUp() {
        when(currentUser.currentUser()).thenReturn(user);
        when(user.getRole()).thenReturn(RoleEnum.USER);
        when(pages.findAll()).thenAnswer(call -> List.copyOf(stored));
        when(pages.count()).thenAnswer(call -> (long) stored.size());
        when(pages.findByTitle(anyString())).thenAnswer(call -> stored.stream()
                .filter(page -> page.getTitle().equals(call.getArgument(0))).toList());
        when(pages.save(any())).thenAnswer(call -> {
            // Like JPA: saving a stored page changes it, it does not add it a second time.
            if (!stored.contains(call.<GuidePage>getArgument(0))) {
                stored.add(call.getArgument(0));
            }
            return call.getArgument(0);
        });
        when(hidden.findAll()).thenAnswer(call -> List.copyOf(marks));
        when(hidden.save(any())).thenAnswer(call -> {
            marks.add(call.getArgument(0));
            return call.getArgument(0);
        });
        org.mockito.Mockito.doAnswer(call -> marks.remove(call.<GuideHidden>getArgument(0))).when(hidden).delete(any());
        org.mockito.Mockito.doAnswer(call -> stored.remove(call.<GuidePage>getArgument(0))).when(pages).delete(any());
        interactor = new GuideInteractor(pages, hidden, () -> List.of(
                new GuideTemplate.Page("", "Übersicht", "[[Überblick Home]]"),
                new GuideTemplate.Page("00. FAQ", "Übersicht", "Fragen"),
                new GuideTemplate.Page("01. Seiten/1. Spiel/1. Home", "Überblick Home", "Home")),
                currentUser, enforced, Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void anEmptyGuideGetsTheTemplate_onlyOnce() {
        assertEquals(new GuideInteractor.TemplateSync(3, 0, 0), interactor.syncTemplate());
        assertEquals(new GuideInteractor.TemplateSync(0, 0, 0), interactor.syncTemplate());
        assertEquals(3, interactor.overview().pages().size());
    }

    @Test
    void aNewTemplateChangesOnlyPagesNobodyChanged_andAddsMissingPages() {
        final GuidePage unchanged = GuidePage.fromTemplate("01. Seiten/1. Spiel/1. Home", "Überblick Home", "alt", NOW);
        final GuidePage changedInApp = GuidePage.fromTemplate("00. FAQ", "Übersicht", "alt", NOW);
        changedInApp.change("00. FAQ", "Übersicht", "Text des Admins", NOW);
        final GuidePage writtenInApp = new GuidePage("", "Übersicht", "eigene Seite", NOW);
        stored.addAll(List.of(unchanged, changedInApp, writtenInApp));

        assertEquals(new GuideInteractor.TemplateSync(0, 1, 0), interactor.syncTemplate());
        assertEquals("Home", unchanged.getContent());
        assertEquals("Text des Admins", changedInApp.getContent());
        assertEquals("eigene Seite", writtenInApp.getContent());
        assertTrue(unchanged.isUnchangedTemplate());
        assertEquals(new GuideInteractor.TemplateSync(0, 0, 0), interactor.syncTemplate());
    }

    @Test
    void aPageTheTemplateNoLongerHasGoes_unlessSomebodyChangedIt() {
        interactor.syncTemplate();
        final GuidePage renamed = GuidePage.fromTemplate("01. Seiten", "Zweck", "alt", NOW);
        final GuidePage changedInApp = GuidePage.fromTemplate("01. Seiten", "Alt geändert", "alt", NOW);
        changedInApp.change("01. Seiten", "Alt geändert", "Text des Admins", NOW);
        final GuidePage writtenInApp = new GuidePage("01. Seiten", "Eigene Seite", "Text", NOW);
        stored.addAll(List.of(renamed, changedInApp, writtenInApp));

        assertEquals(new GuideInteractor.TemplateSync(0, 0, 1), interactor.syncTemplate());
        assertFalse(stored.contains(renamed));
        assertTrue(stored.containsAll(List.of(changedInApp, writtenInApp)));
    }

    @Test
    void lineEndsOfAWindowsCheckoutAreNoChange() {
        assertEquals(GuidePage.hashOf("a\nb\n"), GuidePage.hashOf("a\r\nb\r\n"));
    }

    @Test
    void aWikiLinkFindsThePageNearestToTheTop() {
        interactor.syncTemplate();
        assertEquals("", interactor.pageByTitle("Übersicht").folderPath());
        assertEquals("Home", interactor.pageByTitle(" Überblick Home ").content());
    }

    @Test
    void onlyTheAdminEdits_everyUserHidesTheGuideForHimself() {
        assertFalse(interactor.overview().editable());
        assertThrows(ForbiddenException.class, () -> interactor.create("", "Neu", "Text"));

        interactor.setHidden(true);
        interactor.setHidden(true);
        assertTrue(interactor.overview().hidden());
        assertEquals(1, marks.size());
        interactor.setHidden(false);
        assertFalse(interactor.overview().hidden());

        when(user.getRole()).thenReturn(RoleEnum.ADMIN);
        assertEquals("FAQ/Neu", interactor.create(" FAQ // Neu ", "Seite", "Text").folderPath());
    }

    @Test
    void aPageNeedsATitleWithoutBrackets() {
        assertThrows(IllegalArgumentException.class, () -> new GuidePage("", " ", "", NOW));
        assertThrows(IllegalArgumentException.class, () -> new GuidePage("", "a[b]", "", NOW));
    }

    @Test
    void theTemplateOfTheResourcesHasTheOverviewAtTheTop() {
        final List<GuideTemplate.Page> template = new ResourceGuideTemplate().pages();
        assertTrue(template.size() > 10);
        assertTrue(template.stream().anyMatch(page -> page.folderPath().isEmpty() && page.title().equals("Übersicht")));
        assertTrue(template.stream().anyMatch(page -> page.folderPath().equals("01. Seiten/1. Spiel/1. Home")
                && page.title().equals("Überblick Home")));
    }
}
