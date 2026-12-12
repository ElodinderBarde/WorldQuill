package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.usecase.AdminAccess;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.AdminShopTypeDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogNameRequest;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogShopType;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.JobPositionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeAdminCatalogDTO;

import java.text.Collator;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;

/**
 * Admin of the shop types and the global job positions (admin page, section "Ladentypen und Positionen"). The catalog
 * applies to all users, so only an admin changes it. The own positions of the users are not part of it
 * (ShopPositionInteractor, slice shop); an own position may have the name of a global one created later. A shop type that shops or settlement rules use is not deleted: the shops
 * belong to other users, and the admin must not move their data. Renaming keeps the shops; map stamps match the
 * types by name, so a new name can change which stamps get the type.
 */
public class ShopTypeAdminInteractor {

    static final int MAX_SHOP_TYPE_NAME_LENGTH = 45;
    static final int MAX_POSITION_NAME_LENGTH = 50;
    private static final String SHOP_TYPE = "Ladentyp";
    private static final String POSITION = "Position";

    private final ShopTypeAdminGateway gateway;
    private final AdminAccess adminAccess;

    public ShopTypeAdminInteractor(ShopTypeAdminGateway gateway, AdminAccess adminAccess) {
        this.gateway = gateway;
        this.adminAccess = adminAccess;
    }

    public ShopTypeAdminCatalogDTO catalog() {
        adminAccess.requireAdmin();
        return currentCatalog();
    }

    public ShopTypeAdminCatalogDTO createShopType(CatalogNameRequest request) {
        adminAccess.requireAdmin();
        final String name = validName(request, MAX_SHOP_TYPE_NAME_LENGTH);
        requireUniqueName(name, gateway.shopTypes(), CatalogShopType::id, CatalogShopType::name, null, SHOP_TYPE);
        gateway.createShopType(name);
        return currentCatalog();
    }

    public ShopTypeAdminCatalogDTO renameShopType(long id, CatalogNameRequest request) {
        adminAccess.requireAdmin();
        final List<CatalogShopType> types = gateway.shopTypes();
        requireShopType(types, id);
        final String name = validName(request, MAX_SHOP_TYPE_NAME_LENGTH);
        requireUniqueName(name, types, CatalogShopType::id, CatalogShopType::name, id, SHOP_TYPE);
        gateway.renameShopType(id, name);
        return currentCatalog();
    }

    public ShopTypeAdminCatalogDTO deleteShopType(long id) {
        adminAccess.requireAdmin();
        final CatalogShopType type = requireShopType(gateway.shopTypes(), id);
        final int shops = gateway.shopCountByType().getOrDefault(id, 0);
        final int rules = gateway.ruleCountByType().getOrDefault(id, 0);
        if (shops > 0 || rules > 0) {
            throw new ConflictException(inUseMessage(type.name().strip(), shops, rules));
        }
        if (!gateway.deleteUnusedShopType(id)) {
            throw new ConflictException("Der Ladentyp «" + type.name().strip() + "» wird inzwischen von einem Laden verwendet.");
        }
        return currentCatalog();
    }

    public ShopTypeAdminCatalogDTO createJobPosition(CatalogNameRequest request) {
        adminAccess.requireAdmin();
        final String name = validName(request, MAX_POSITION_NAME_LENGTH);
        requireUniqueName(name, gateway.jobPositions(), JobPositionDTO::id, JobPositionDTO::name, null, POSITION);
        gateway.createJobPosition(name);
        return currentCatalog();
    }

    public ShopTypeAdminCatalogDTO renameJobPosition(long id, CatalogNameRequest request) {
        adminAccess.requireAdmin();
        final List<JobPositionDTO> positions = gateway.jobPositions();
        requirePosition(positions, id);
        final String name = validName(request, MAX_POSITION_NAME_LENGTH);
        requireUniqueName(name, positions, JobPositionDTO::id, JobPositionDTO::name, id, POSITION);
        gateway.renameJobPosition(id, name);
        return currentCatalog();
    }

    /**
     * Also removes the position from every shop type. A position that NPCs have is not deleted: the NPCs belong to
     * other users and would disappear from the staff lists of their shops.
     */
    public ShopTypeAdminCatalogDTO deleteJobPosition(long id) {
        adminAccess.requireAdmin();
        final JobPositionDTO position = requirePosition(gateway.jobPositions(), id);
        final String name = position.name() == null ? "" : position.name().strip();
        final long assignments = gateway.assignmentCount(id);
        if (assignments > 0) {
            throw new ConflictException("Die Position «" + name + "» ist noch "
                    + (assignments == 1 ? "einem NPC" : assignments + " NPCs") + " (aller Benutzer) zugewiesen. "
                    + "Eine verwendete Position kann nicht gelöscht werden; benenne sie stattdessen um.");
        }
        if (!gateway.deleteUnassignedJobPosition(id)) {
            throw new ConflictException("Die Position «" + name + "» wurde inzwischen einem NPC zugewiesen.");
        }
        return currentCatalog();
    }

    public ShopTypeAdminCatalogDTO linkPosition(long shopTypeId, long positionId) {
        adminAccess.requireAdmin();
        requireShopType(gateway.shopTypes(), shopTypeId);
        requirePosition(gateway.jobPositions(), positionId);
        gateway.linkPosition(shopTypeId, positionId);
        return currentCatalog();
    }

    public ShopTypeAdminCatalogDTO unlinkPosition(long shopTypeId, long positionId) {
        adminAccess.requireAdmin();
        requireShopType(gateway.shopTypes(), shopTypeId);
        requirePosition(gateway.jobPositions(), positionId);
        gateway.unlinkPosition(shopTypeId, positionId);
        return currentCatalog();
    }

    private ShopTypeAdminCatalogDTO currentCatalog() {
        final Map<Long, Integer> shops = gateway.shopCountByType();
        final Map<Long, Integer> rules = gateway.ruleCountByType();
        final Collator german = german();
        final List<AdminShopTypeDTO> types = gateway.shopTypes().stream()
                .map(type -> new AdminShopTypeDTO(type.id(), type.name(), type.positionIds(),
                        shops.getOrDefault(type.id(), 0), rules.getOrDefault(type.id(), 0)))
                .sorted(Comparator.comparing(AdminShopTypeDTO::name, german))
                .toList();
        final List<JobPositionDTO> positions = new ArrayList<>(gateway.jobPositions());
        positions.sort(Comparator.comparing(JobPositionDTO::name, german));
        return new ShopTypeAdminCatalogDTO(types, List.copyOf(positions));
    }

    private static CatalogShopType requireShopType(List<CatalogShopType> types, long id) {
        return types.stream().filter(type -> type.id() == id).findFirst()
                .orElseThrow(() -> new NotFoundException(SHOP_TYPE, id));
    }

    private static JobPositionDTO requirePosition(List<JobPositionDTO> positions, long id) {
        return positions.stream().filter(position -> position.id() == id).findFirst()
                .orElseThrow(() -> new NotFoundException(POSITION, id));
    }

    private static String validName(CatalogNameRequest request, int maxLength) {
        final String name = request == null || request.name() == null ? "" : request.name().strip();
        if (name.isEmpty()) {
            throw new IllegalArgumentException("Der Name fehlt.");
        }
        if (name.length() > maxLength) {
            throw new IllegalArgumentException("Der Name ist länger als " + maxLength + " Zeichen.");
        }
        return name;
    }

    /**
     * Compares like the collation of the tables (utf8mb4_0900_ai_ci): "Bücherei" and "bucherei" are the same name.
     * Existing names are stripped: older rows can end with a space ("Schiffahrt ").
     */
    private static <T> void requireUniqueName(String name, List<T> entries, Function<T, Long> id, Function<T, String> nameOf,
                                              Long ownId, String kind) {
        final Collator german = german();
        entries.stream()
                .filter(entry -> !id.apply(entry).equals(ownId))
                .filter(entry -> nameOf.apply(entry) != null && german.equals(nameOf.apply(entry).strip(), name))
                .findFirst()
                .ifPresent(entry -> {
                    throw new ConflictException(kind + " «" + nameOf.apply(entry).strip() + "» existiert schon.");
                });
    }

    private static String inUseMessage(String typeName, int shops, int rules) {
        final List<String> users = new ArrayList<>();
        if (shops > 0) {
            users.add(shops + (shops == 1 ? " Laden" : " Läden"));
        }
        if (rules > 0) {
            users.add(rules + (rules == 1 ? " Siedlungsregel" : " Siedlungsregeln"));
        }
        return "Der Ladentyp «" + typeName + "» wird noch verwendet: " + String.join(" und ", users)
                + " (aller Benutzer). Ein verwendeter Ladentyp kann nicht gelöscht werden; benenne ihn stattdessen um.";
    }

    // Collator is not thread-safe: one instance per call.
    private static Collator german() {
        final Collator collator = Collator.getInstance(Locale.GERMAN);
        collator.setStrength(Collator.PRIMARY);
        return collator;
    }
}
