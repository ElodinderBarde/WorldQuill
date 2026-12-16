package ch.Elodin.RealmQuill.slices.auth.framework.mail;

import ch.Elodin.RealmQuill.slices.auth.usecase.MailDeliveryException;
import ch.Elodin.RealmQuill.slices.auth.usecase.OperatorMail;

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

/**
 * Mail to the operator over SMTP (spring.mail.*): to app.mail.support-address, else to app.mail.from.
 * Plain text; "reply" in the mail program answers the visitor.
 */
@Component
public class SmtpOperatorMail implements OperatorMail {

    private static final Logger LOG = LoggerFactory.getLogger(SmtpOperatorMail.class);
    private static final String SUBJECT = "RealmQuill: Anfrage Registrierungscode";

    private final ObjectProvider<JavaMailSender> mailSender;
    private final AccountMailProperties properties;
    private final String smtpHost;

    public SmtpOperatorMail(ObjectProvider<JavaMailSender> mailSender, AccountMailProperties properties,
                            @Value("${spring.mail.host:}") String smtpHost) {
        this.mailSender = mailSender;
        this.properties = properties;
        this.smtpHost = smtpHost;
    }

    @Override
    public boolean isAvailable() {
        return !smtpHost.isBlank() && !properties.from().isBlank() && mailSender.getIfAvailable() != null;
    }

    @Override
    public void sendRegistrationRequest(String name, String replyTo, String message) {
        final JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null || !isAvailable()) {
            throw new MailDeliveryException("Mailversand ist nicht konfiguriert (MAIL_HOST, MAIL_FROM)", null);
        }
        try {
            final MimeMessage mail = sender.createMimeMessage();
            final MimeMessageHelper helper = new MimeMessageHelper(mail, false, StandardCharsets.UTF_8.name());
            helper.setFrom(properties.from(), properties.fromName());
            helper.setTo(operatorAddress());
            helper.setReplyTo(replyTo);
            helper.setSubject(SUBJECT);
            helper.setText("Anfrage über das Kontaktformular der Startseite.\n\nName: " + name + "\nE-Mail: " + replyTo
                    + "\n\nNachricht:\n" + (message.isEmpty() ? "(keine)" : message) + "\n");
            sender.send(mail);
            // No name and no address in the log: they are personal data.
            LOG.info("Anfrage Registrierungscode an den Betreiber gesendet");
        } catch (MessagingException | MailException | UnsupportedEncodingException e) {
            throw new MailDeliveryException("Die Anfrage konnte nicht gesendet werden.", e);
        }
    }

    private String operatorAddress() {
        return properties.supportAddress().isBlank() ? properties.from() : properties.supportAddress();
    }
}
