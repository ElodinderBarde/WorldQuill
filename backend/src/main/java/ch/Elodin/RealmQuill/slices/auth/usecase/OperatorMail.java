package ch.Elodin.RealmQuill.slices.auth.usecase;

/** Port: mail to the operator of the server (contact form of the landing page). */
public interface OperatorMail {

    /** False without mail configuration or without address of the operator. */
    boolean isAvailable();

    /**
     * The answer of the operator goes to replyTo.
     * @throws MailDeliveryException when the mail server refuses the mail or cannot be reached
     */
    void sendRegistrationRequest(String name, String replyTo, String message);
}
