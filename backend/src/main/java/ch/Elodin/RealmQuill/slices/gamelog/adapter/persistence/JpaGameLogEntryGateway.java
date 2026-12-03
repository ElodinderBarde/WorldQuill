package ch.Elodin.RealmQuill.slices.gamelog.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.gamelog.entity.GameLogEntry;
import ch.Elodin.RealmQuill.slices.gamelog.framework.persistence.GameLogEntryRepository;
import ch.Elodin.RealmQuill.slices.gamelog.usecase.GameLogEntryGateway;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class JpaGameLogEntryGateway extends JpaEntityGateway<GameLogEntry, Long> implements GameLogEntryGateway {

    private final GameLogEntryRepository repository;

    public JpaGameLogEntryGateway(GameLogEntryRepository repository) {
        super(repository, GameLogEntry.class);
        this.repository = repository;
    }

    @Override
    public List<GameLogEntry> findLatest(Integer campaignId, int limit) {
        return repository.findLatest(campaignId, PageRequest.of(0, limit));
    }

    @Override
    public List<GameLogEntry> findSince(Integer campaignId, Instant since) {
        return repository.findSince(campaignId, since);
    }
}
