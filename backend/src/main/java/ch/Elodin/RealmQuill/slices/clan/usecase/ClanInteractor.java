package ch.Elodin.RealmQuill.slices.clan.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.function.Function;

@Service
public class ClanInteractor {

    private final ClanGateway clanGateway;
    private final EntityNoteUpdater noteUpdater;

    public ClanInteractor(ClanGateway clanGateway, EntityNoteUpdater noteUpdater) {
        this.clanGateway = clanGateway;
        this.noteUpdater = noteUpdater;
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
}
