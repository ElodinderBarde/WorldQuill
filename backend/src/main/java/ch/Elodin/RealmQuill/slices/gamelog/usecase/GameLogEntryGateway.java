package ch.Elodin.RealmQuill.slices.gamelog.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.gamelog.entity.GameLogEntry;

import java.time.Instant;
import java.util.List;

public interface GameLogEntryGateway extends EntityGateway<GameLogEntry, Long> {

    /** Newest first; campaignId null: all worlds. Entries without world belong to every world. */
    List<GameLogEntry> findLatest(Integer campaignId, int limit);

    /** Entries from since on; campaignId null: all worlds. Entries without world belong to every world. */
    List<GameLogEntry> findSince(Integer campaignId, Instant since);
}
