package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyMode;
import org.junit.jupiter.api.Test;

import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CampaignInteractorTest {

    private static final int WORLD_ID = 1;

    private final CampaignGateway gateway = mock(CampaignGateway.class);
    private final CampaignInteractor interactor = new CampaignInteractor(gateway);

    @Test
    void newWorld_showsCoins() {
        assertEquals(CurrencyMode.COINS, new Campaign().getCurrencyMode());
    }

    @Test
    void changeCurrencyMode_setsTheMode() {
        final Campaign world = new Campaign();
        when(gateway.modify(eq(WORLD_ID), any())).thenAnswer(call -> {
            call.<Consumer<Campaign>>getArgument(1).accept(world);
            return world;
        });

        assertSame(world, interactor.changeCurrencyMode(WORLD_ID, CurrencyMode.GOLD_ONLY));
        assertEquals(CurrencyMode.GOLD_ONLY, world.getCurrencyMode());
    }

    @Test
    void changeCurrencyMode_withoutMode_isRejected() {
        assertThrows(IllegalArgumentException.class, () -> interactor.changeCurrencyMode(WORLD_ID, null));
        verify(gateway, never()).modify(anyInt(), any());
    }
}
