package ch.Elodin.RealmQuill.slices.map.usecase;

import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ShopTypeMatchTest {

    private static final List<ShopTypeOption> TYPES = List.of(
            new ShopTypeOption(1, "Taverne", List.of(new StaffPosition(10, "Wirt"))),
            new ShopTypeOption(2, "Einkauf (Diverses)", List.of()),
            new ShopTypeOption(3, "Kräuterladen", List.of()),
            new ShopTypeOption(4, "Bücherei", List.of()),
            new ShopTypeOption(5, "Magische Gegenstände", List.of()));

    @Test
    void flagIsTheKeyOfTheName() {
        assertThat(ShopTypeMatch.forFlag("taverne", TYPES)).map(ShopTypeOption::id).hasValue(1L);
        assertThat(ShopTypeMatch.forFlag("einkauf_diverses", TYPES)).map(ShopTypeOption::id).hasValue(2L);
        assertThat(ShopTypeMatch.forFlag("buecherei", TYPES)).map(ShopTypeOption::id).hasValue(4L);
        assertThat(ShopTypeMatch.forFlag("magische_gegenstaende", TYPES)).map(ShopTypeOption::id).hasValue(5L);
    }

    @Test
    void flagMayBeTheStartOfALongerName() {
        assertThat(ShopTypeMatch.forFlag("kraeuter", TYPES)).map(ShopTypeOption::id).hasValue(3L);
    }

    @Test
    void flagWithoutShopTypeGivesNothing() {
        assertThat(ShopTypeMatch.forFlag("kirche", TYPES)).isEmpty();
        assertThat(ShopTypeMatch.forFlag(null, TYPES)).isEmpty();
    }
}
