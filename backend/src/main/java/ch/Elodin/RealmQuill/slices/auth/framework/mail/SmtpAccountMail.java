package ch.Elodin.RealmQuill.slices.auth.framework.mail;

import ch.Elodin.RealmQuill.slices.auth.entity.AppUser;
import ch.Elodin.RealmQuill.slices.auth.usecase.AccountMail;
import ch.Elodin.RealmQuill.slices.auth.usecase.MailDeliveryException;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/**
 * Sends the account mails over SMTP (spring.mail.*), text and HTML in one mail (multipart/alternative).
 * Without spring.mail.host the adapter is not available and sends nothing.
 */
@Component
public class SmtpAccountMail implements AccountMail {

    private static final Logger LOG = LoggerFactory.getLogger(SmtpAccountMail.class);

    // Paths of the frontend pages (frontend/src/slices/auth/comproot/authPaths.js).
    static final String CONFIRM_EMAIL_PATH = "/confirm-email";
    static final String RESET_PASSWORD_PATH = "/reset-password";

    private static final String CONFIRMATION_TEMPLATE = "registration-confirm";
    private static final String CONFIRMATION_SUBJECT = "RealmQuill: E-Mail-Adresse bestätigen";
    private static final String RESET_TEMPLATE = "password-reset";
    private static final String RESET_SUBJECT = "RealmQuill: Passwort zurücksetzen";

    private final ObjectProvider<JavaMailSender> mailSender;
    private final MailTemplateRenderer renderer;
    private final AccountMailProperties properties;
    private final String smtpHost;

    public SmtpAccountMail(ObjectProvider<JavaMailSender> mailSender, MailTemplateRenderer renderer,
                           AccountMailProperties properties, @Value("${spring.mail.host:}") String smtpHost) {
        this.mailSender = mailSender;
        this.renderer = renderer;
        this.properties = properties;
        this.smtpHost = smtpHost;
    }

    @Override
    public boolean isAvailable() {
        return !smtpHost.isBlank() && !properties.from().isBlank() && mailSender.getIfAvailable() != null;
    }

    @Override
    public void sendEmailConfirmation(AppUser user, String rawToken, Duration validity) {
        send(user, CONFIRMATION_SUBJECT, CONFIRMATION_TEMPLATE, Map.of(
                "username", user.getUsername(),
                "actionUrl", properties.linkTo(CONFIRM_EMAIL_PATH, rawToken),
                "validHours", String.valueOf(validity.toHours()),
                "supportEmail", supportAddress()));
    }

    @Override
    public void sendPasswordReset(AppUser user, String rawToken, Duration validity) {
        send(user, RESET_SUBJECT, RESET_TEMPLATE, Map.of(
                "username", user.getUsername(),
                "actionUrl", properties.linkTo(RESET_PASSWORD_PATH, rawToken),
                "validMinutes", String.valueOf(validity.toMinutes()),
                "supportEmail", supportAddress()));
    }

    private String supportAddress() {
        return properties.supportAddress().isBlank() ? properties.from() : properties.supportAddress();
    }

    private void send(AppUser user, String subject, String templateName, Map<String, String> values) {
        final JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null || !isAvailable()) {
            throw new MailDeliveryException("Mailversand ist nicht konfiguriert (MAIL_HOST, MAIL_FROM)", null);
        }
        final MailTemplateRenderer.RenderedMail mail = renderer.render(templateName, values);
        try {
            final MimeMessage message = sender.createMimeMessage();
            final MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(properties.from(), properties.fromName());
            helper.setTo(user.getEmail());
            helper.setSubject(subject);
            helper.setText(mail.text(), mail.html());
            sender.send(message);
            // User id only: the address is personal data and does not belong in the log.
            LOG.info("Mail '{}' an Benutzer {} gesendet", templateName, user.getId());
        } catch (MessagingException | MailException | UnsupportedEncodingException e) {
            throw new MailDeliveryException("Mail '" + templateName + "' nicht gesendet: " + e.getMessage(), e);
        }
    }
}
