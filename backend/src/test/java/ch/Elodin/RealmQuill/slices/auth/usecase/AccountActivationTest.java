package ch.Elodin.RealmQuill.slices.auth.usecase;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class AccountActivationTest {

    @Test
    void everyListenerHearsTheActivation() {
        final AccountActivationListener first = mock(AccountActivationListener.class);
        final AccountActivationListener second = mock(AccountActivationListener.class);

        new AccountActivation(List.of(first, second)).activated(7L);

        verify(first).accountActivated(7L);
        verify(second).accountActivated(7L);
    }

    @Test
    void aFailingListenerDoesNotStopTheOthers() {
        final AccountActivationListener failing = mock(AccountActivationListener.class);
        final AccountActivationListener other = mock(AccountActivationListener.class);
        doThrow(new IllegalStateException("kaputt")).when(failing).accountActivated(7L);

        new AccountActivation(List.of(failing, other)).activated(7L);

        verify(other).accountActivated(7L);
    }
}
