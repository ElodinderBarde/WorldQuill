package ch.Elodin.RealmQuill.slices.shop.adapter.persistence;

import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopCountsDTO;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** Rows of the count query become ShopCountsDTO; the database may return other number types or null. */
class JpaShopGatewayTest {

    @Test
    void toCountsReadsAnyNumberTypeAndNullAsZero() {
        assertEquals(new ShopCountsDTO(3, 2, 1, 4, 17), JpaShopGateway.toCounts(new Object[] {3, 2L, 1L, 4L, 17L}));
        assertEquals(new ShopCountsDTO(5, 0, 0, 0, 0), JpaShopGateway.toCounts(new Object[] {5, 0L, 0L, 0L, null}));
    }
}
