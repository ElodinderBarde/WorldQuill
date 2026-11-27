package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.request.QuestCreateDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuestInteractor {

    private static final int DEFAULT_CAMPAIGN_ID = 1;

    private final QuestGateway questGateway;
    private final EntityGatewayCatalog gatewayCatalog;
    private final EntityNoteUpdater noteUpdater;

    public QuestInteractor(QuestGateway questGateway, EntityGatewayCatalog gatewayCatalog,
                           EntityNoteUpdater noteUpdater) {
        this.questGateway = questGateway;
        this.gatewayCatalog = gatewayCatalog;
        this.noteUpdater = noteUpdater;
    }

    public List<Quest> getAll() {
        return questGateway.findAll();
    }

    public List<Quest> getActive() {
        return questGateway.findActive();
    }

    public Quest create(QuestCreateDTO request) {
        final Quest quest = new Quest();
        quest.setQuestName(request.getQuestname());
        quest.setDescription(request.getDescription());
        quest.setGroup(request.getGroup());
        quest.setPrice_gold(request.getPriceGold());
        quest.setPrice_item(request.getPriceItem());
        quest.setActive(request.isActive());
        quest.setStatus(EnumQuest.fromString(request.getStatus()));
        final int campaignId = request.getCampaignId() != null ? request.getCampaignId() : DEFAULT_CAMPAIGN_ID;
        quest.setCampaign(gatewayCatalog.findById(Campaign.class, campaignId).orElse(null));
        if (request.getQuestlocationId() > 0) {
            quest.setQuestlocation(gatewayCatalog.findById(Location.class, request.getQuestlocationId()).orElse(null));
        }
        if (request.getPreviousQuestId() != null) {
            quest.setPreviousQuest(questGateway.findById(request.getPreviousQuestId()).orElse(null));
        }
        noteUpdater.write(quest, request.getNotes());
        return questGateway.save(quest);
    }

    public void updateNotes(int id, String notes) {
        questGateway.modify(id, quest -> noteUpdater.write(quest, notes));
    }

    public void complete(int id) {
        questGateway.modify(id, quest -> quest.setStatus(EnumQuest.abgeschlossen));
    }

    public void reopen(int id) {
        questGateway.modify(id, quest -> quest.setStatus(EnumQuest.offen));
    }

    public void setActive(int id, Boolean active) {
        questGateway.modify(id, quest -> quest.setActive(active));
    }
}
