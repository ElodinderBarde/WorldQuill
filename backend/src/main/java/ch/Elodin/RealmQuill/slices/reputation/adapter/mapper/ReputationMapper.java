package ch.Elodin.RealmQuill.slices.reputation.adapter.mapper;

import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationConflict;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationEvent;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationTier;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationChange;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.ChangeRequest;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.EffectDTO;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.EventDTO;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.RelationDTO;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationDTOs.StandingDTO;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationEffect;

import org.springframework.stereotype.Component;

@Component
public class ReputationMapper {

    // A new standing in a preview has no id yet (0 is never a database id).
    private static final int UNSAVED_ID = 0;

    public StandingDTO toDTO(Reputation reputation) {
        return new StandingDTO(
                reputation.getId() == UNSAVED_ID ? null : reputation.getId(),
                reputation.getClan() != null ? reputation.getClan().getId() : null,
                reputation.partyName(),
                reputation.getLocation() != null ? reputation.getLocation().toString() : null,
                reputation.getPlayerCharacter() != null ? reputation.getPlayerCharacter().getId() : null,
                reputation.getPlayerCharacter() != null ? reputation.getPlayerCharacter().getCharacterName() : null,
                reputation.getAmount(),
                reputation.tier().name(),
                reputation.getTargetFaction() != null ? reputation.getTargetFaction().getId() : null);
    }

    /** The standing of a preview shows the value before the change; the effect carries the value after it. */
    public EffectDTO toDTO(ReputationEffect effect) {
        return new EffectDTO(toDTO(effect.reputation()), effect.relation() == null ? null : effect.relation().name(),
                effect.amountBefore(), effect.change(), effect.amountAfter(), ReputationTier.of(effect.amountAfter()).name());
    }

    public EventDTO toDTO(ReputationEvent event) {
        return new EventDTO(event.getId(), event.getAmountChange(), event.getAmountAfter(), event.getReason(),
                event.getCausedBy() != null, event.getCreatedAt());
    }

    public RelationDTO toDTO(ReputationConflict relation) {
        return new RelationDTO(
                relation.getId().getSourceClanId(),
                relation.getSourceClan() != null ? relation.getSourceClan().getClan() : null,
                relation.getId().getTargetClanId(),
                relation.getTargetClan() != null ? relation.getTargetClan().getClan() : null,
                relation.getRelation().name(),
                relation.getRelation().sharePercent(),
                relation.getConflictType(),
                relation.getNotes());
    }

    public ReputationChange toChange(ChangeRequest request) {
        return new ReputationChange(request.reputationId(), request.clanId(), request.playerCharacterId(),
                request.change(), request.reason(), request.spread(), request.factionId());
    }
}
