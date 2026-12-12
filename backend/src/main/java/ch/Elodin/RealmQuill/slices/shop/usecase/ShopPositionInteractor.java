package ch.Elodin.RealmQuill.slices.shop.usecase;

import ch.Elodin.RealmQuill.core.usecase.exception.ConflictException;
import ch.Elodin.RealmQuill.core.usecase.exception.ForbiddenException;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.auth.usecase.CurrentUserGateway;
import ch.Elodin.RealmQuill.slices.shop.entity.ShopEmployee;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.request.ShopPositionNameRequest;
import ch.Elodin.RealmQuill.slices.shop.usecase.model.response.ShopPositionDTO;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Positions of shop employees: every user sees the global positions and his own ones. A user creates, renames and
 * deletes only his own positions; the global ones belong to the admin page (ShopTypeAdminInteractor). A name exists
 * once among the positions that a user sees, so an own position cannot repeat a global one.
 */
@Service
public class ShopPositionInteractor implements ShopPositionAccess {

    /** Length of the column shop_employee.position. */
    static final int MAX_NAME_LENGTH = 50;
    private static final String POSITION = "Position";

    private final ShopPositionGateway gateway;
    private final CurrentUserGateway currentUser;

    public ShopPositionInteractor(ShopPositionGateway gateway, CurrentUserGateway currentUser) {
        this.gateway = gateway;
        this.currentUser = currentUser;
    }

    /** Global and own positions, sorted by name. */
    public List<ShopPositionDTO> visiblePositions() {
        return gateway.findVisibleTo(currentUserId()).stream()
                .sorted(Comparator.comparing(ShopPositionInteractor::nameOf, german()))
                .map(ShopPositionInteractor::toDto)
                .toList();
    }

    @Transactional
    public ShopPositionDTO createOwn(ShopPositionNameRequest request) {
        final long userId = currentUserId();
        final String name = validName(request);
        requireUniqueName(name, gateway.findVisibleTo(userId), null);
        final ShopEmployee position = new ShopEmployee();
        position.setPosition(name);
        position.setOwnerId(userId);
        return toDto(gateway.save(position));
    }

    @Transactional
    public ShopPositionDTO renameOwn(int id, ShopPositionNameRequest request) {
        final long userId = currentUserId();
        final ShopEmployee position = requireOwn(id, userId);
        final String name = validName(request);
        requireUniqueName(name, gateway.findVisibleTo(userId), id);
        position.setPosition(name);
        return toDto(gateway.save(position));
    }

    /** An assigned position stays: the NPCs would lose their place in the shop list. */
    @Transactional
    public void deleteOwn(int id) {
        final ShopEmployee position = requireOwn(id, currentUserId());
        final long assignments = gateway.countAssignments(id);
        if (assignments > 0) {
            throw new ConflictException(inUseMessage(nameOf(position), assignments));
        }
        if (!gateway.deleteUnassigned(id)) {
            throw new ConflictException("Die Position «" + nameOf(position) + "» wurde inzwischen einem NPC zugewiesen.");
        }
    }

    @Override
    public ShopEmployee requireAssignable(int positionId) {
        final ShopEmployee position = gateway.findById(positionId)
                .orElseThrow(() -> new IllegalArgumentException("Position nicht gefunden: " + positionId));
        // Global first: the map publication hires staff in a background job, there only global positions occur.
        if (position.isGlobal()) {
            return position;
        }
        if (!position.isVisibleTo(currentUserId())) {
            throw new ForbiddenException("Die Position " + positionId + " gehört einem anderen Benutzer.");
        }
        return position;
    }

    private ShopEmployee requireOwn(int id, long userId) {
        final ShopEmployee position = gateway.findById(id).orElseThrow(() -> new NotFoundException(POSITION, id));
        if (position.isGlobal()) {
            throw new ForbiddenException("Die Position «" + nameOf(position)
                    + "» gilt für alle Benutzer; nur ein Administrator ändert sie auf der Admin-Seite.");
        }
        if (!position.isVisibleTo(userId)) {
            throw new ForbiddenException("Die Position " + id + " gehört einem anderen Benutzer.");
        }
        return position;
    }

    private long currentUserId() {
        return currentUser.currentUser().getId();
    }

    private static String validName(ShopPositionNameRequest request) {
        final String name = request == null || request.name() == null ? "" : request.name().strip();
        if (name.isEmpty()) {
            throw new IllegalArgumentException("Der Name fehlt.");
        }
        if (name.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist länger als " + MAX_NAME_LENGTH + " Zeichen.");
        }
        return name;
    }

    /** Compares like the collation of the table (utf8mb4_0900_ai_ci): "Wächter" and "wachter" are the same name. */
    private static void requireUniqueName(String name, List<ShopEmployee> visible, Integer ownId) {
        final Collator german = german();
        visible.stream()
                .filter(position -> ownId == null || position.getId() != ownId)
                .filter(position -> german.equals(nameOf(position), name))
                .findFirst()
                .ifPresent(position -> {
                    throw new ConflictException("Die Position «" + nameOf(position) + "» gibt es schon"
                            + (position.isGlobal() ? " als allgemeine Position." : "."));
                });
    }

    private static String inUseMessage(String name, long assignments) {
        return "Die Position «" + name + "» ist noch " + (assignments == 1 ? "einem NPC" : assignments + " NPCs")
                + " zugewiesen. Eine verwendete Position kann nicht gelöscht werden; benenne sie stattdessen um.";
    }

    private static ShopPositionDTO toDto(ShopEmployee position) {
        return new ShopPositionDTO(position.getId(), position.getPosition(), position.isGlobal());
    }

    // Older rows can end with a space or have no name.
    private static String nameOf(ShopEmployee position) {
        return position.getPosition() == null ? "" : position.getPosition().strip();
    }

    // Collator is not thread-safe: one instance per call.
    private static Collator german() {
        final Collator collator = Collator.getInstance(Locale.GERMAN);
        collator.setStrength(Collator.PRIMARY);
        return collator;
    }
}
