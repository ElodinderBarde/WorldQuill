package ch.Elodin.RealmQuill.slices.auth.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.TooManyRequestsException;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Contact form of the landing page: a visitor asks for a registration code. The request goes as mail to the
 * operator; the server stores nothing (name and address are personal data). A visitor (IP address) may send a few
 * requests per hour. A filled hidden field ("website") marks a bot: the answer says "sent", nothing goes out.
 */
public class ContactInteractor {

    static final int MAX_NAME_LENGTH = 80;
    static final int MAX_EMAIL_LENGTH = 101;
    static final int MAX_MESSAGE_LENGTH = 2000;
    static final int MAX_REQUESTS_PER_WINDOW = 3;
    static final Duration WINDOW = Duration.ofHours(1);
    private static final Pattern EMAIL = Pattern.compile("[^@\\s]+@[^@\\s]+\\.[^@\\s]+");

    /** A request of the form; website: the hidden field that only bots fill. */
    public record ContactRequest(String name, String email, String message, String website) {
    }

    private final OperatorMail mail;
    private final Clock clock;
    private final Map<String, Deque<Instant>> requestsByOrigin = new HashMap<>();

    public ContactInteractor(OperatorMail mail, Clock clock) {
        this.mail = mail;
        this.clock = clock;
    }

    public boolean isAvailable() {
        return mail.isAvailable();
    }

    /**
     * @throws IllegalArgumentException for a missing or too long field or an invalid address
     * @throws TooManyRequestsException after too many requests of the same origin
     * @throws MailDeliveryException when the mail cannot be sent or no mail is configured
     */
    public void requestRegistrationCode(ContactRequest request, String origin) {
        if (request.website() != null && !request.website().isBlank()) {
            return;
        }
        final String name = required(request.name(), MAX_NAME_LENGTH, "Name");
        final String email = required(request.email(), MAX_EMAIL_LENGTH, "E-Mail-Adresse");
        if (!EMAIL.matcher(email).matches()) {
            throw new IllegalArgumentException("Die E-Mail-Adresse ist ungültig.");
        }
        final String message = request.message() == null ? "" : request.message().trim();
        if (message.length() > MAX_MESSAGE_LENGTH) {
            throw new IllegalArgumentException("Die Nachricht ist zu lang (höchstens " + MAX_MESSAGE_LENGTH + " Zeichen).");
        }
        if (!mail.isAvailable()) {
            throw new MailDeliveryException("Das Kontaktformular ist auf diesem Server nicht eingerichtet.", null);
        }
        countRequest(origin == null ? "" : origin);
        mail.sendRegistrationRequest(name, email, message);
    }

    private synchronized void countRequest(String origin) {
        final Instant now = clock.instant();
        final Deque<Instant> recent = requestsByOrigin.computeIfAbsent(origin, key -> new ArrayDeque<>());
        while (!recent.isEmpty() && recent.peekFirst().isBefore(now.minus(WINDOW))) {
            recent.pollFirst();
        }
        if (recent.size() >= MAX_REQUESTS_PER_WINDOW) {
            throw new TooManyRequestsException("Zu viele Anfragen. Bitte versuche es in einer Stunde wieder.");
        }
        recent.addLast(now);
        // Old origins go, so the map does not grow without end.
        requestsByOrigin.values().removeIf(times -> times.isEmpty() || times.peekLast().isBefore(now.minus(WINDOW)));
    }

    private static String required(String value, int maxLength, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Bitte fülle das Feld " + field + " aus.");
        }
        final String trimmed = value.trim();
        if (trimmed.length() > maxLength) {
            throw new IllegalArgumentException("Das Feld " + field + " ist zu lang.");
        }
        return trimmed;
    }
}
