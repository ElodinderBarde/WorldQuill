package ch.Elodin.RealmQuill.slices.reputation.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.core.usecase.exception.NotFoundException;
import ch.Elodin.RealmQuill.slices.reputation.entity.RelationGraphPosition;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationEvent;
import ch.Elodin.RealmQuill.slices.reputation.framework.persistence.RelationGraphPositionRepository;
import ch.Elodin.RealmQuill.slices.reputation.framework.persistence.ReputationConflictRepository;
import ch.Elodin.RealmQuill.slices.reputation.framework.persistence.ReputationEventRepository;
import ch.Elodin.RealmQuill.slices.reputation.framework.persistence.ReputationRepository;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ClanRelationGateway;
import ch.Elodin.RealmQuill.slices.reputation.usecase.RelationGraphPositionGateway;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ReputationEventGateway;
import ch.Elodin.RealmQuill.slices.reputation.usecase.ReputationGateway;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.Optional;

/** Gateway implementations of the reputation slice over Spring Data. */
@Configuration
public class ReputationPersistenceAdapters {

    @Bean
    public ReputationGateway reputationGateway(ReputationRepository repository) {
        return new JpaReputationGateway(repository);
    }

    @Bean
    public ReputationEventGateway reputationEventGateway(ReputationEventRepository repository) {
        return new ReputationEventGateway() {
            @Override
            public ReputationEvent save(ReputationEvent event) {
                return repository.save(event);
            }

            @Override
            public List<ReputationEvent> findByReputationId(int reputationId) {
                return repository.findByReputationIdOrderByCreatedAtDescIdDesc(reputationId);
            }

            @Override
            public ReputationEvent getById(long eventId) {
                return repository.findById(eventId)
                        .orElseThrow(() -> new NotFoundException(ReputationEvent.class.getSimpleName(), eventId));
            }

            @Override
            public List<ReputationEvent> findCausedBy(long eventId) {
                return repository.findByCausedById(eventId);
            }

            @Override
            public void delete(ReputationEvent event) {
                repository.delete(event);
            }
        };
    }

    @Bean
    public ClanRelationGateway clanRelationGateway(ReputationConflictRepository repository) {
        return new ClanRelationGateway() {
            @Override
            public List<ReputationConflict> findAll() {
                return repository.findAll();
            }

            @Override
            public List<ReputationConflict> findBetween(int firstClanId, int secondClanId) {
                return repository.findBetween(firstClanId, secondClanId);
            }

            @Override
            public ReputationConflict save(ReputationConflict relation) {
                return repository.save(relation);
            }

            @Override
            public void deleteAll(List<ReputationConflict> relations) {
                repository.deleteAll(relations);
            }
        };
    }

    @Bean
    public RelationGraphPositionGateway relationGraphPositionGateway(RelationGraphPositionRepository repository) {
        return new JpaRelationGraphPositionGateway(repository);
    }

    static final class JpaRelationGraphPositionGateway extends JpaEntityGateway<RelationGraphPosition, Integer>
            implements RelationGraphPositionGateway {

        private final RelationGraphPositionRepository repository;

        JpaRelationGraphPositionGateway(RelationGraphPositionRepository repository) {
            super(repository, RelationGraphPosition.class);
            this.repository = repository;
        }

        @Override
        public Optional<RelationGraphPosition> findByClan(int clanId) {
            return repository.findByClanId(clanId);
        }

        @Override
        public Optional<RelationGraphPosition> findByFaction(int factionId) {
            return repository.findByFactionId(factionId);
        }
    }

    static final class JpaReputationGateway extends JpaEntityGateway<Reputation, Integer> implements ReputationGateway {

        private final ReputationRepository repository;

        JpaReputationGateway(ReputationRepository repository) {
            super(repository, Reputation.class);
            this.repository = repository;
        }

        @Override
        public Optional<Reputation> findStanding(int clanId, Long playerCharacterId) {
            return repository.findStandings(clanId, playerCharacterId).stream().findFirst();
        }

        @Override
        public Optional<Reputation> findFactionStanding(int factionId, Long playerCharacterId) {
            return repository.findFactionStandings(factionId, playerCharacterId).stream().findFirst();
        }

        @Override
        public List<Reputation> findByClanId(int clanId) {
            return repository.findByClanId(clanId);
        }
    }
}
