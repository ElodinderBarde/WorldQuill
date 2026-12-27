package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyMode;
import ch.Elodin.RealmQuill.slices.world.entity.CurrencyUnit;
import org.junit.jupiter.api.Test;

import java.util.List;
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

        assertSame(world, interactor.changeCurrency(WORLD_ID, CurrencyMode.GOLD_ONLY, null));
        assertEquals(CurrencyMode.GOLD_ONLY, world.getCurrencyMode());
    }

    @Test
    void changeCurrencyMode_withoutMode_isRejected() {
        assertThrows(IllegalArgumentException.class, () -> interactor.changeCurrency(WORLD_ID, null, null));
        verify(gateway, never()).modify(anyInt(), any());
    }

    @Test
    void changeCurrency_custom_storesTheUnitsFromTheLargestDown() {
        final Campaign world = worldOfGateway();

        interactor.changeCurrency(WORLD_ID, CurrencyMode.CUSTOM,
                List.of(new CurrencyUnit(" HE ", "Heller", 1), new CurrencyUnit("KR", "Krone", 100)));

        assertEquals(CurrencyMode.CUSTOM, world.getCurrencyMode());
        assertEquals(List.of(new CurrencyUnit("KR", "Krone", 100), new CurrencyUnit("HE", "Heller", 1)),
                world.getCurrencyUnits());
    }

    @Test
    void changeCurrency_customWithoutUnits_isRejected() {
        worldOfGateway();
        assertThrows(IllegalArgumentException.class, () -> interactor.changeCurrency(WORLD_ID, CurrencyMode.CUSTOM, null));
    }

    @Test
    void changeCurrency_backToCoins_keepsTheUnits() {
        final Campaign world = worldOfGateway();
        world.setCurrencyUnits(List.of(new CurrencyUnit("KR", "Krone", 100)));

        interactor.changeCurrency(WORLD_ID, CurrencyMode.COINS, null);

        assertEquals(CurrencyMode.COINS, world.getCurrencyMode());
        assertEquals(1, world.getCurrencyUnits().size());
    }

    private Campaign worldOfGateway() {
        final Campaign world = new Campaign();
        when(gateway.modify(eq(WORLD_ID), any())).thenAnswer(call -> {
            call.<Consumer<Campaign>>getArgument(1).accept(world);
            return world;
        });
        return world;
    }
}
