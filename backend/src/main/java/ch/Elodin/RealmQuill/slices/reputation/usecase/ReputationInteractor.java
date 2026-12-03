package ch.Elodin.RealmQuill.slices.reputation.usecase;

import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.world.entity.Faction;
import ch.Elodin.RealmQuill.slices.clan.entity.Clan;
import ch.Elodin.RealmQuill.slices.clan.usecase.ClanGateway;
import ch.Elodin.RealmQuill.slices.player.usecase.PlayerCharacterGateway;
import ch.Elodin.RealmQuill.slices.reputation.entity.ClanRelation;
import ch.Elodin.RealmQuill.slices.reputation.entity.Reputation;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationEvent;
import ch.Elodin.RealmQuill.slices.reputation.entity.ReputationSpread;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationChange;
import ch.Elodin.RealmQuill.slices.reputation.usecase.model.ReputationEffect;

import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Reputation of the party and of the player characters with the clans and the factions.
 * A change can spread over the clan relations; preview() shows all effects without saving.
 */
public class ReputationInteractor {

    private static final int MAX_REASON_LENGTH = 255;
    private static final int MAX_CHANGE = 2 * Reputation.MAX_AMOUNT;

    private record PlannedChange(Reputation reputation, ClanRelation relation, int requestedChange) {
    }

    private final ReputationGateway reputationGateway;
    private final ReputationEventGateway eventGateway;
    private final ClanRelationGateway relationGateway;
    private final ClanGateway clanGateway;
    private final PlayerCharacterGateway playerCharacterGateway;
    private final ReputationSpread spread;
    private final Clock clock;
    private final EntityGatewayCatalog gatewayCatalog;
    private final GameLog gameLog;

    public ReputationInteractor(ReputationGateway reputationGateway, ReputationEventGateway eventGateway,
                                ClanRelationGateway relationGateway, ClanGateway clanGateway,
                                PlayerCharacterGateway playerCharacterGateway, ReputationSpread spread, Clock clock,
                                EntityGatewayCatalog gatewayCatalog, GameLog gameLog) {
        this.gatewayCatalog = gatewayCatalog;
        this.gameLog = gameLog;
        this.reputationGateway = reputationGateway;
        this.eventGateway = eventGateway;
        this.relationGateway = relationGateway;
        this.clanGateway = clanGateway;
        this.playerCharacterGateway = playerCharacterGateway;
        this.spread = spread;
        this.clock = clock;
    }

    public List<Reputation> getAll() {
        return reputationGateway.findAll();
    }

    public List<ReputationEvent> history(int reputationId) {
        reputationGateway.getById(reputationId);
        return eventGateway.findByReputationId(reputationId);
    }

    /** Effects of the change; nothing is saved. */
    @Transactional(readOnly = true)
    public List<ReputationEffect> preview(ReputationChange request) {
        return plan(request).stream()
                .map(planned -> new ReputationEffect(planned.reputation(), planned.relation(),
                        planned.reputation().getAmount(), planned.reputation().effectiveChange(planned.requestedChange())))
                .toList();
    }

    /** Applies the change and its spread, and writes one history entry per changed standing. */
    @Transactional
    public List<ReputationEffect> apply(ReputationChange request) {
        final Instant now = Instant.now(clock);
        final List<ReputationEffect> effects = new ArrayList<>();
        ReputationEvent cause = null;
        for (final PlannedChange planned : plan(request)) {
            final Reputation reputation = planned.reputation();
            final int before = reputation.getAmount();
            final int applied = reputation.applyChange(planned.requestedChange());
            final Reputation saved = reputationGateway.save(reputation);
            final ReputationEvent event = eventGateway.save(event(saved, applied, reasonOf(request, planned), cause, now));
            if (cause == null) {
                cause = event;
            }
            effects.add(new ReputationEffect(saved, planned.relation(), before, applied));
        }
        logChange(effects, request);
        return effects;
    }

    // One log entry per booking: the direct change, and how many standings the spread changed too.
    private void logChange(List<ReputationEffect> effects, ReputationChange request) {
        if (effects.isEmpty()) {
            return;
        }
        final Reputation direct = effects.getFirst().reputation();
        final int applied = effects.getFirst().change();
        final String who = direct.getPlayerCharacter() == null ? "Gruppe" : direct.getPlayerCharacter().noteTitle();
        final String spreadText = effects.size() > 1 ? " (+" + (effects.size() - 1) + " durch Ausbreitung)" : "";
        final String reason = request.reason() == null || request.reason().isBlank() ? "" : ": " + request.reason().trim();
        gameLog.record(GameLogKind.REPUTATION,
                "Ruf von " + who + " bei " + direct.partyName() + " " + signed(applied) + spreadText + reason, worldOf(direct));
    }

    private static String signed(int value) {
        return value > 0 ? "+" + value : String.valueOf(value);
    }

    private static Integer worldOf(Reputation reputation) {
        if (reputation.getClan() != null && reputation.getClan().getCampaign() != null) {
            return reputation.getClan().getCampaign().getId();
        }
        if (reputation.getTargetFaction() != null && reputation.getTargetFaction().getCampaign() != null) {
            return reputation.getTargetFaction().getCampaign().getId();
        }
        return null;
    }

    /**
     * Removes one booking and the bookings it caused at related clans. The affected standings are calculated
     * again from their remaining bookings, so the values and the history stay consistent.
     */
    @Transactional
    public void deleteBooking(long eventId) {
        final ReputationEvent booking = eventGateway.getById(eventId);
        eventGateway.findCausedBy(eventId).forEach(this::removeAndRecalculate);
        removeAndRecalculate(booking);
    }

    private void removeAndRecalculate(ReputationEvent booking) {
        final Reputation reputation = booking.getReputation();
        final List<ReputationEvent> bookingsOldestFirst = new ArrayList<>(eventGateway.findByReputationId(reputation.getId()));
        Collections.reverse(bookingsOldestFirst);
        final int start = bookingsOldestFirst.isEmpty() ? 0 : bookingsOldestFirst.get(0).amountBefore();
        bookingsOldestFirst.removeIf(candidate -> candidate.getId().equals(booking.getId()));
        eventGateway.delete(booking);
        reputation.replay(start, bookingsOldestFirst);
        bookingsOldestFirst.forEach(eventGateway::save);
        reputationGateway.save(reputation);
    }

    @Transactional
    public void delete(int reputationId) {
        reputationGateway.delete(reputationGateway.getById(reputationId));
    }

    private List<PlannedChange> plan(ReputationChange request) {
        validate(request);
        final Reputation direct = request.reputationId() != null ? reputationGateway.getById(request.reputationId())
                : request.factionId() != null ? factionStanding(request.factionId(), request.playerCharacterId())
                : standing(request.clanId(), request.playerCharacterId());
        final List<PlannedChange> planned = new ArrayList<>();
        planned.add(new PlannedChange(direct, null, request.change()));
        if (request.spread() && direct.getClan() != null) {
            final Long playerCharacterId = direct.getPlayerCharacter() != null ? direct.getPlayerCharacter().getId() : null;
            spread.effects(direct.getClan().getId(), request.change(), relationGateway.findAll()).forEach(effect ->
                    planned.add(new PlannedChange(standing(effect.clanId(), playerCharacterId), effect.relation(), effect.change())));
        }
        return planned;
    }

    private void validate(ReputationChange request) {
        if (request.reputationId() == null && request.clanId() == null && request.factionId() == null) {
            throw new IllegalArgumentException("Ruf ohne Ziel: reputationId, clanId oder factionId angeben.");
        }
        if (request.change() == 0 || Math.abs(request.change()) > MAX_CHANGE) {
            throw new IllegalArgumentException("Die Aenderung muss zwischen -" + MAX_CHANGE + " und " + MAX_CHANGE
                    + " liegen und darf nicht 0 sein.");
        }
        if (request.reason() != null && request.reason().length() > MAX_REASON_LENGTH) {
            throw new IllegalArgumentException("Der Grund ist laenger als " + MAX_REASON_LENGTH + " Zeichen.");
        }
    }

    /** Existing standing, or a new one at 0 (saved only by apply). */
    private Reputation standing(int clanId, Long playerCharacterId) {
        return reputationGateway.findStanding(clanId, playerCharacterId).orElseGet(() -> {
            final Reputation reputation = new Reputation();
            final Clan clan = clanGateway.getById(clanId);
            reputation.setClan(clan);
            reputation.setPlayerCharacter(playerCharacterId == null ? null : playerCharacterGateway.getById(playerCharacterId));
            return reputation;
        });
    }

    /** Existing standing with the faction, or a new one at 0 (saved only by apply). */
    private Reputation factionStanding(int factionId, Long playerCharacterId) {
        return reputationGateway.findFactionStanding(factionId, playerCharacterId).orElseGet(() -> {
            final Reputation reputation = new Reputation();
            reputation.setTargetFaction(gatewayCatalog.<Faction, Integer>gatewayFor(Faction.class).getById(factionId));
            reputation.setPlayerCharacter(playerCharacterId == null ? null : playerCharacterGateway.getById(playerCharacterId));
            return reputation;
        });
    }

    private String reasonOf(ReputationChange request, PlannedChange planned) {
        final String reason = request.reason() == null || request.reason().isBlank() ? null : request.reason().trim();
        if (planned.relation() == null) {
            return reason;
        }
        final String spreadNote = "Folge ueber Beziehung " + planned.relation().name();
        final String text = reason == null ? spreadNote : spreadNote + ": " + reason;
        return text.length() > MAX_REASON_LENGTH ? text.substring(0, MAX_REASON_LENGTH) : text;
    }

    private ReputationEvent event(Reputation reputation, int applied, String reason, ReputationEvent cause, Instant now) {
        final ReputationEvent event = new ReputationEvent();
        event.setReputation(reputation);
        event.setAmountChange(applied);
        event.setAmountAfter(reputation.getAmount());
        event.setReason(reason);
        event.setCausedBy(cause);
        event.setCreatedAt(now);
        return event;
    }
}
