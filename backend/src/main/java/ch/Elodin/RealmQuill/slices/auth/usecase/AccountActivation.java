package ch.Elodin.RealmQuill.slices.auth.usecase;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

/** Tells the listeners that an account can be used now. Called once per account. */
@Service
public class AccountActivation {

    private static final Logger LOG = LoggerFactory.getLogger(AccountActivation.class);

    private final List<AccountActivationListener> listeners;

    public AccountActivation(List<AccountActivationListener> listeners) {
        this.listeners = List.copyOf(listeners);
    }

    /** A failing listener only goes to the log: the account stays usable, and the other listeners still run. */
    public void activated(long userId) {
        for (final AccountActivationListener listener : listeners) {
            try {
                listener.accountActivated(userId);
            } catch (RuntimeException e) {
                LOG.warn("Aktivierung von Benutzer {}: {} fehlgeschlagen: {}", userId,
                        listener.getClass().getSimpleName(), e.getMessage());
            }
        }
    }
}
