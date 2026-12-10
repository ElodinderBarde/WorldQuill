package ch.Elodin.RealmQuill.slices.auth.framework.mail;

import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MailTemplateRendererTest {

    private static final String LINK = "https://realmquill.com/reset-password#token=abc_DEF-123";

    private final MailTemplateRenderer renderer = new MailTemplateRenderer();

    private static Map<String, String> resetValues(String username) {
        return Map.of("username", username, "actionUrl", LINK, "validMinutes", "30",
                "supportEmail", "elodinadmin@realmquill.com");
    }

    @Test
    void fillsEveryPlaceholderOfTheResetMail() {
        final MailTemplateRenderer.RenderedMail mail = renderer.render("password-reset", resetValues("Elodin"));

        assertTrue(mail.text().contains(LINK));
        assertTrue(mail.html().contains("href=\"" + LINK + "\""));
        assertTrue(mail.html().contains("30 Minuten"));
        assertFalse(mail.text().contains("{{"));
        assertFalse(mail.html().contains("{{"));
    }

    @Test
    void fillsEveryPlaceholderOfTheConfirmationMail() {
        final MailTemplateRenderer.RenderedMail mail = renderer.render("registration-confirm", Map.of(
                "username", "Elodin", "actionUrl", LINK, "validHours", "48",
                "supportEmail", "elodinadmin@realmquill.com"));

        assertTrue(mail.html().contains("48 Stunden"));
        assertFalse(mail.html().contains("{{"));
        assertFalse(mail.text().contains("{{"));
    }

    @Test
    void escapesTheUserNameOnlyInTheHtmlPart() {
        final MailTemplateRenderer.RenderedMail mail =
                renderer.render("password-reset", resetValues("<b>Böse</b>"));

        assertTrue(mail.html().contains("&lt;b&gt;"));
        assertFalse(mail.html().contains("<b>B"));
        assertTrue(mail.text().contains("<b>Böse</b>"));
    }

    @Test
    void missingValueIsAnError() {
        assertThrows(IllegalStateException.class,
                () -> renderer.render("password-reset", Map.of("username", "Elodin")));
    }

    @Test
    void linkPutsTheTokenIntoTheFragment() {
        final AccountMailProperties properties = new AccountMailProperties("a@b.ch", "RealmQuill", "",
                "https://realmquill.com/", Duration.ofHours(48), Duration.ofMinutes(30));

        assertEquals("https://realmquill.com/reset-password#token=xyz",
                properties.linkTo(SmtpAccountMail.RESET_PASSWORD_PATH, "xyz"));
    }
}
