package ch.Elodin.RealmQuill.slices.clan.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.entity.Familienclan;
import ch.Elodin.RealmQuill.slices.clan.usecase.model.request.ClanUpdateRequest;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.function.Function;

@Service
public class ClanInteractor {

    private static final int MAX_NAME_LENGTH = 255;

    private final ClanGateway clanGateway;
    private final EntityNoteUpdater noteUpdater;
    private final EntityGatewayCatalog gatewayCatalog;
    private final List<ClanRemovalListener> removalListeners;

    public ClanInteractor(ClanGateway clanGateway, EntityNoteUpdater noteUpdater, EntityGatewayCatalog gatewayCatalog,
                          List<ClanRemovalListener> removalListeners) {
        this.clanGateway = clanGateway;
        this.noteUpdater = noteUpdater;
        this.gatewayCatalog = gatewayCatalog;
        this.removalListeners = removalListeners;
    }

    /** Runs the presenter inside the transaction, because the location of a clan is loaded lazily. */
    @Transactional(readOnly = true)
    public <R> R getAll(Function<List<Clan>, R> presenter) {
        return presenter.apply(clanGateway.findAll());
    }

    public List<String> getAllClanNames() {
        return clanGateway.findAllClanNames();
    }

    public List<Clan> getFamilienclans() {
        return clanGateway.findAllFamilienclans();
    }

    public List<Clan> getNonFamilienclans() {
        return clanGateway.findAllNonFamilienclans();
    }

    public Clan create(Clan clan) {
        return clanGateway.save(clan);
    }

    public String getClanNotes(int clanId) {
        return clanGateway.getById(clanId).getClanNotes();
    }

    public Clan updateNotes(int clanId, String clanNotes) {
        return clanGateway.modify(clanId, existing -> noteUpdater.write(existing, clanNotes));
    }

    public Clan getById(int id) {
        return clanGateway.getById(id);
    }

    /** Name, family clan and seat. The title of the clan note follows the name. */
    @Transactional
    public Clan update(int clanId, ClanUpdateRequest request) {
        final Clan clan = clanGateway.getById(clanId);
        final String name = validName(request.name(), clanId);
        clan.setClan(name);
        clan.setIsFamilyClan(request.isFamilyClan() ? Familienclan.Y : Familienclan.N);
        clan.setLocation(request.locationId() == null ? null
                : gatewayCatalog.<Location, Integer>gatewayFor(Location.class).getById(request.locationId()));
        if (clan.getNoteId() != null) {
            noteUpdater.write(clan, clan.getClanNotes());
        }
        return clanGateway.save(clan);
    }

    /**
     * Deletes the clan with its note. The NPCs stay without clan; standings and relations with the clan go
     * (see the ClanRemovalListener implementations). A faction loses the clan as its core (ON DELETE SET NULL).
     */
    @Transactional
    public void delete(int clanId) {
        final Clan clan = clanGateway.getById(clanId);
        removalListeners.forEach(listener -> listener.beforeClanRemoved(clan));
        noteUpdater.remove(clan);
        clanGateway.delete(clan);
    }

    private String validName(String requestedName, int clanId) {
        final String name = requestedName == null ? "" : requestedName.trim();
        if (name.isEmpty() || name.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Clanname muss 1 bis " + MAX_NAME_LENGTH + " Zeichen lang sein.");
        }
        clanGateway.findByClan(name)
                .filter(other -> other.getId() != clanId)
                .ifPresent(other -> {
                    throw new IllegalArgumentException("Ein Clan mit dem Namen \"" + name + "\" existiert schon.");
                });
        return name;
    }
}
