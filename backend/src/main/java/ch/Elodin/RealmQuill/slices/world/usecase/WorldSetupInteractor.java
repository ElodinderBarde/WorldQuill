package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.slices.player.usecase.PartyInteractor;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldEntryRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldSetupRequest;
import ch.Elodin.RealmQuill.slices.world.usecase.model.request.WorldSetupRequest.SettlementSetup;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeDTO;
import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

/**
 * Intro: creates a world with its optional description, first settlement (optionally in a new faction)
 * and first party. One transaction: when one part fails, nothing is created.
 */
@Service
public class WorldSetupInteractor {

    static final int MAX_WORLD_NAME_LENGTH = 50;
    private static final Set<WorldNodeType> SETTLEMENT_TYPES =
            Set.of(WorldNodeType.CITY, WorldNodeType.VILLAGE, WorldNodeType.SITE);

    private final CampaignGateway campaignGateway;
    private final EntityNoteUpdater noteUpdater;
    private final WorldEntryInteractor entryInteractor;
    private final PartyInteractor partyInteractor;

    public WorldSetupInteractor(CampaignGateway campaignGateway, EntityNoteUpdater noteUpdater,
                                WorldEntryInteractor entryInteractor, PartyInteractor partyInteractor) {
        this.campaignGateway = campaignGateway;
        this.noteUpdater = noteUpdater;
        this.entryInteractor = entryInteractor;
        this.partyInteractor = partyInteractor;
    }

    @Transactional
    public Campaign create(WorldSetupRequest request) {
        final Campaign campaign = createCampaign(validWorldName(request.worldName()), request.description());
        if (request.settlement() != null && isFilled(request.settlement().name())) {
            createSettlement(campaign.getId(), request.settlement());
        }
        if (isFilled(request.partyName())) {
            partyInteractor.create(request.partyName());
        }
        return campaign;
    }

    private Campaign createCampaign(String name, String description) {
        final Campaign campaign = new Campaign();
        campaign.setCampaignName(name);
        if (isFilled(description)) {
            noteUpdater.write(campaign, description);
        }
        return campaignGateway.save(campaign);
    }

    private void createSettlement(int campaignId, SettlementSetup settlement) {
        if (!SETTLEMENT_TYPES.contains(settlement.type())) {
            throw new IllegalArgumentException("Die erste Ortschaft ist eine Stadt, ein Dorf oder ein anderer Ort.");
        }
        Integer factionId = null;
        if (isFilled(settlement.factionName())) {
            final WorldNodeDTO faction = entryInteractor.create(campaignId,
                    new WorldEntryRequest(WorldNodeType.FACTION, settlement.factionName(), null, null));
            factionId = faction.id();
        }
        final WorldNodeType parentType = factionId == null ? null : WorldNodeType.FACTION;
        entryInteractor.create(campaignId,
                new WorldEntryRequest(settlement.type(), settlement.name(), parentType, factionId));
    }

    /** The name of a world is unique per user (the gateway sees only the worlds of the current user). */
    private String validWorldName(String name) {
        if (!isFilled(name)) {
            throw new IllegalArgumentException("Die Welt braucht einen Namen.");
        }
        final String trimmed = name.trim();
        if (trimmed.length() > MAX_WORLD_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name der Welt ist laenger als " + MAX_WORLD_NAME_LENGTH + " Zeichen.");
        }
        final boolean taken = campaignGateway.findAll().stream()
                .anyMatch(existing -> trimmed.equalsIgnoreCase(existing.getCampaignName()));
        if (taken) {
            throw new IllegalArgumentException("Eine Welt mit dem Namen \"" + trimmed + "\" gibt es schon.");
        }
        return trimmed;
    }

    private static boolean isFilled(String text) {
        return text != null && !text.isBlank();
    }
}
