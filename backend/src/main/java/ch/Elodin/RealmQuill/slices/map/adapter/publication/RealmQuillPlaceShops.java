package ch.Elodin.RealmQuill.slices.map.adapter.publication;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopStockInteractor;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.map.usecase.PlaceShops;
import ch.Elodin.RealmQuill.slices.map.usecase.model.ShopTypeOption;
import ch.Elodin.RealmQuill.slices.map.usecase.model.StaffPosition;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementRuleInteractor;
import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeCatalog;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.NameRequest;
import ch.Elodin.RealmQuill.slices.shop.entity.Shop;
import ch.Elodin.RealmQuill.slices.shop.usecase.ShopInteractor;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;

import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Shops through the shop slice; shop types and generated names through the settlement slice (the same names as the
 * rule test run: unique in the world).
 */
public class RealmQuillPlaceShops implements PlaceShops {

    private final ShopInteractor shopInteractor;
    private final ShopTypeCatalog shopTypeCatalog;
    private final SettlementRuleInteractor settlement;
    private final EntityGatewayCatalog gatewayCatalog;
    private final JdbcTemplate jdbc;
    private final ShopStockInteractor stockInteractor;
    /** Items for the stock, loaded once per adapter use: a publication stocks many shops from the same list. */
    private volatile StockItems stockItems;

    private record StockItems(List<Item> items, long loadedAt) {
    }

    /** A publication runs in steps over some seconds; after this the item list is read again. */
    private static final long STOCK_ITEMS_MAX_AGE_MS = 60_000;

    public RealmQuillPlaceShops(ShopInteractor shopInteractor, ShopTypeCatalog shopTypeCatalog,
                                SettlementRuleInteractor settlement, EntityGatewayCatalog gatewayCatalog, JdbcTemplate jdbc,
                                ShopStockInteractor stockInteractor) {
        this.shopInteractor = shopInteractor;
        this.shopTypeCatalog = shopTypeCatalog;
        this.settlement = settlement;
        this.gatewayCatalog = gatewayCatalog;
        this.jdbc = jdbc;
        this.stockInteractor = stockInteractor;
    }

    @Override
    public int stock(int shopId, String shopTypeName) {
        if (stockInteractor.presetFor(shopTypeName).isEmpty()) {
            return 0;
        }
        final long now = System.currentTimeMillis();
        StockItems current = stockItems;
        if (current == null || now - current.loadedAt() > STOCK_ITEMS_MAX_AGE_MS) {
            current = new StockItems(stockInteractor.stockableItems(), now);
            stockItems = current;
        }
        return stockInteractor.stock(shopId, shopTypeName, current.items());
    }

    @Override
    public List<ShopTypeOption> shopTypes() {
        return shopTypeCatalog.shopTypes().stream()
                .map(type -> new ShopTypeOption(type.id(), type.name(), type.positions().stream()
                        .map(position -> new StaffPosition(Math.toIntExact(position.id()), position.name()))
                        .toList()))
                .toList();
    }

    @Override
    public Optional<String> name(int shopId) {
        return shopInteractor.findById(shopId).map(Shop::getName);
    }

    @Override
    public String newName(long shopTypeId, Long worldId, Set<String> reserved) {
        return settlement.generateName(new NameRequest(worldId, shopTypeId, List.copyOf(reserved))).name();
    }

    @Override
    public int create(long placeId, Long worldId, long shopTypeId, String name) {
        final ShopDTO request = new ShopDTO();
        request.setName(name);
        request.setShopTypeId(Math.toIntExact(shopTypeId));
        request.setLocationId(Math.toIntExact(placeId));
        final Shop shop = shopInteractor.create(request);
        if (worldId != null) {
            // The shop list of a world filters by the campaign of the shop.
            gatewayCatalog.<Campaign, Integer>gatewayFor(Campaign.class).findById(Math.toIntExact(worldId)).ifPresent(shop::setCampaign);
        }
        return shop.getShopId();
    }

    /**
     * Plain SQL: the shop page query loads whole NPCs (joins of up to 61 tables); here one row per shop is enough.
     * The shop id comes from a link of the current user's map.
     */
    @Override
    public boolean hasStaff(int shopId) {
        final Integer count = jdbc.queryForObject("""
                SELECT COUNT(*) FROM npc n
                JOIN shop_relations r ON r.shop_relations_ID = n.shop_relations_id
                WHERE r.shop_ID = ? AND r.shop_employee_ID IS NOT NULL""", Integer.class, shopId);
        return count != null && count > 0;
    }

    @Override
    public List<StaffPosition> globalPositions(List<String> names) {
        if (names.isEmpty()) {
            return List.of();
        }
        final String placeholders = String.join(", ", names.stream().map(name -> "?").toList());
        final List<StaffPosition> found = jdbc.query(
                "SELECT shop_employee_ID, position FROM shop_employee WHERE owner_id IS NULL AND position IN (" + placeholders + ")",
                (row, index) -> new StaffPosition(row.getInt("shop_employee_ID"), row.getString("position")), names.toArray());
        return found.stream().sorted(Comparator.comparingInt(position -> names.indexOf(position.name()))).toList();
    }
}
