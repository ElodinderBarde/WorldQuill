package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.RelationGraphPosition;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.RelationGraphPositionDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/** Node positions of the relation graph that the user chose by dragging; nodes without a position keep the automatic layout. */
public class RelationGraphLayoutInteractor {

    // Far larger than the graph (1000 x 640); only rejects values that cannot come from a drag.
    static final double MAX_COORDINATE = 10_000;

    private final RelationGraphPositionGateway positionGateway;
    private final ClanGateway clanGateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public RelationGraphLayoutInteractor(RelationGraphPositionGateway positionGateway, ClanGateway clanGateway,
                                         EntityGatewayCatalog gatewayCatalog) {
        this.positionGateway = positionGateway;
        this.clanGateway = clanGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    public List<RelationGraphPositionDTO> positions() {
        return positionGateway.findAll().stream().map(RelationGraphLayoutInteractor::toDTO).toList();
    }

    /** Stores the position of one node; replaces an earlier one. */
    @Transactional
    public RelationGraphPositionDTO place(RelationGraphPositionDTO request) {
        requireOneNode(request);
        requireCoordinate(request.x(), "x");
        requireCoordinate(request.y(), "y");
        final RelationGraphPosition position = existingOrNew(request);
        position.setX(request.x());
        position.setY(request.y());
        return toDTO(positionGateway.save(position));
    }

    /** Back to the automatic layout for all nodes. */
    @Transactional
    public void reset() {
        positionGateway.findAll().forEach(positionGateway::delete);
    }

    private RelationGraphPosition existingOrNew(RelationGraphPositionDTO request) {
        final Optional<RelationGraphPosition> existing = request.clanId() != null
                ? positionGateway.findByClan(request.clanId())
                : positionGateway.findByFaction(request.factionId());
        return existing.orElseGet(() -> newPosition(request));
    }

    // getById: an unknown or foreign clan or faction gives 404 before the database refuses the foreign key.
    private RelationGraphPosition newPosition(RelationGraphPositionDTO request) {
        final RelationGraphPosition position = new RelationGraphPosition();
        if (request.clanId() != null) {
            position.setClanId(clanGateway.getById(request.clanId()).getId());
        } else {
            position.setFactionId(gatewayCatalog.<Faction, Integer>gatewayFor(Faction.class).getById(request.factionId()).getId());
        }
        return position;
    }

    private static void requireOneNode(RelationGraphPositionDTO request) {
        if ((request.clanId() == null) == (request.factionId() == null)) {
            throw new IllegalArgumentException("Genau eines von clanId und factionId angeben");
        }
    }

    private static void requireCoordinate(double value, String name) {
        if (!Double.isFinite(value) || value < 0 || value > MAX_COORDINATE) {
            throw new IllegalArgumentException(name + " muss zwischen 0 und " + MAX_COORDINATE + " liegen");
        }
    }

    private static RelationGraphPositionDTO toDTO(RelationGraphPosition position) {
        return new RelationGraphPositionDTO(position.getClanId(), position.getFactionId(), position.getX(), position.getY());
    }
}
