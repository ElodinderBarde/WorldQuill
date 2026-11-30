package ch.Elodin.RealmQuill.slices.quest.usecase;

import org.springframework.transaction.annotation.Transactional;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;

import ch.Elodin.RealmQuill.slices.quest.entity.QuestNpc;

import ch.Elodin.RealmQuill.core.usecase.notes.EntityNoteUpdater;
import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGatewayCatalog;
import ch.Elodin.RealmQuill.slices.quest.entity.EnumQuest;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.request.QuestCreateDTO;
import ch.Elodin.RealmQuill.slices.world.entity.Campaign;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class QuestInteractor {

    static final String NO_WORLD = "Lege zuerst eine Welt an.";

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
        quest.setCampaign(campaignOf(request.getCampaignId()));
        if (request.getQuestlocationId() > 0) {
            quest.setQuestlocation(gatewayCatalog.findById(Location.class, request.getQuestlocationId()).orElse(null));
        }
        if (request.getPreviousQuestId() != null) {
            quest.setPreviousQuest(questGateway.findById(request.getPreviousQuestId()).orElse(null));
        }
        noteUpdater.write(quest, request.getNotes());
        return questGateway.save(quest);
    }

    /**
     * Every quest belongs to a world. Without an id: the first world of the user
     * (the gateway sees only the worlds of the current user).
     */
    private Campaign campaignOf(Integer campaignId) {
        final EntityGateway<Campaign, Integer> campaigns = gatewayCatalog.gatewayFor(Campaign.class);
        if (campaignId != null) {
            return campaigns.getById(campaignId);
        }
        return campaigns.findAll().stream()
                .min(Comparator.comparingInt(Campaign::getId))
                .orElseThrow(() -> new IllegalArgumentException(NO_WORLD));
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

    /** Deletes the quest with its NPC links and its note; a following quest of a quest line loses its link (FK). */
    @Transactional
    public void delete(int id) {
        final Quest quest = questGateway.getById(id);
        final EntityGateway<QuestNpc, Integer> questNpcGateway = gatewayCatalog.gatewayFor(QuestNpc.class);
        questNpcGateway.findAll().stream()
                .filter(link -> link.getQuest() != null && link.getQuest().getQuestID() == id)
                .forEach(questNpcGateway::delete);
        questGateway.findAll().stream()
                .filter(other -> other.getPreviousQuest() != null && other.getPreviousQuest().getQuestID() == id)
                .forEach(other -> other.setPreviousQuest(null));
        noteUpdater.remove(quest);
        questGateway.delete(quest);
    }
}
