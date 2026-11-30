package ch.Elodin.RealmQuill.slices.world.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;

/** Order of a quest line: each quest gets the quest before it as "previous quest", the first one none. */
@Service
public class QuestLineInteractor {

    static final int MIN_LINE_LENGTH = 2;

    private final CampaignGateway campaignGateway;
    private final EntityGatewayCatalog gatewayCatalog;

    public QuestLineInteractor(CampaignGateway campaignGateway, EntityGatewayCatalog gatewayCatalog) {
        this.campaignGateway = campaignGateway;
        this.gatewayCatalog = gatewayCatalog;
    }

    @Transactional
    public void reorder(int campaignId, List<Integer> questIds) {
        campaignGateway.getById(campaignId);
        if (questIds == null || questIds.size() < MIN_LINE_LENGTH) {
            throw new IllegalArgumentException("Eine Questreihe braucht mindestens zwei Quests.");
        }
        if (new HashSet<>(questIds).size() != questIds.size()) {
            throw new IllegalArgumentException("Eine Quest steht zweimal in der Questreihe.");
        }
        final EntityGateway<Quest, Integer> gateway = gatewayCatalog.gatewayFor(Quest.class);
        final List<Quest> quests = questIds.stream().map(gateway::getById).toList();
        // First all links off, so that no step of the new order forms a circle with an old link.
        quests.forEach(quest -> quest.setPreviousQuest(null));
        for (int index = 1; index < quests.size(); ++index) {
            quests.get(index).setPreviousQuest(quests.get(index - 1));
        }
        quests.forEach(gateway::save);
    }
}
