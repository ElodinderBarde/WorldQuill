package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.slices.item.entity.Item;
import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLog;
import ch.Elodin.RealmQuill.core.usecase.gamelog.GameLogKind;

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

    static final String OWN_PREVIOUS_QUEST = "Eine Quest kann nicht ihre eigene vorherige Quest sein.";

    private final QuestGateway questGateway;
    private final EntityGatewayCatalog gatewayCatalog;
    private final EntityNoteUpdater noteUpdater;
    private final GameLog gameLog;

    public QuestInteractor(QuestGateway questGateway, EntityGatewayCatalog gatewayCatalog,
                           EntityNoteUpdater noteUpdater, GameLog gameLog) {
        this.questGateway = questGateway;
        this.gatewayCatalog = gatewayCatalog;
        this.noteUpdater = noteUpdater;
        this.gameLog = gameLog;
    }

    public List<Quest> getAll() {
        return questGateway.findAll();
    }

    public List<Quest> getActive() {
        return questGateway.findActive();
    }

    public Quest create(QuestCreateDTO request) {
        final Quest quest = new Quest();
        applyDetails(quest, request);
        quest.setActive(request.isActive());
        quest.setStatus(EnumQuest.fromString(request.getStatus()));
        quest.setCampaign(campaignOf(request.getCampaignId()));
        noteUpdater.write(quest, request.getNotes());
        return questGateway.save(quest);
    }

    /**
     * Changes the details of a quest: name, description, group, reward, location, previous quest and the conditions.
     * Status, "active", world and note have own requests and stay.
     */
    @Transactional
    public Quest update(int id, QuestCreateDTO request) {
        if (request.getPreviousQuestId() != null && request.getPreviousQuestId() == id) {
            throw new IllegalArgumentException(OWN_PREVIOUS_QUEST);
        }
        return questGateway.modify(id, quest -> applyDetails(quest, request));
    }

    private void applyDetails(Quest quest, QuestCreateDTO request) {
        quest.setQuestName(request.getQuestname());
        quest.setDescription(request.getDescription());
        quest.setGroup(request.getGroup());
        quest.setRewardCopper(QuestReward.copper(request.getRewardCopper()));
        quest.setRewardItem(request.getRewardItemId() != null
                ? gatewayCatalog.findById(Item.class, request.getRewardItemId()).orElse(null) : null);
        quest.setRewardText(blankToNull(request.getRewardText()));
        quest.setStartCondition(blankToNull(request.getStartCondition()));
        quest.setEndCondition(blankToNull(request.getEndCondition()));
        quest.setQuestlocation(request.getQuestlocationId() > 0
                ? gatewayCatalog.findById(Location.class, request.getQuestlocationId()).orElse(null) : null);
        quest.setPreviousQuest(request.getPreviousQuestId() != null
                ? questGateway.findById(request.getPreviousQuestId()).orElse(null) : null);
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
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

    @Transactional
    public void complete(int id) {
        logStatus(questGateway.modify(id, quest -> quest.setStatus(EnumQuest.abgeschlossen)), "abgeschlossen");
    }

    @Transactional
    public void reopen(int id) {
        logStatus(questGateway.modify(id, quest -> quest.setStatus(EnumQuest.offen)), "wieder offen");
    }

    private void logStatus(Quest quest, String status) {
        gameLog.record(GameLogKind.QUEST_STATUS, "Quest „" + quest.getQuestName() + "“ " + status + ".",
                quest.getCampaign() == null ? null : quest.getCampaign().getId());
    }

    public void setActive(int id, Boolean active) {
        questGateway.modify(id, quest -> quest.setActive(active));
    }

    /** Posts the quest on the notice board of its place or takes it down. A quest without place has no board. */
    public void setPosted(int id, boolean posted) {
        questGateway.modify(id, quest -> {
            if (posted && quest.getQuestlocation() == null) {
                throw new IllegalArgumentException("Die Quest hat keinen Ort und damit kein Anschlagsbrett.");
            }
            quest.setPosted(posted);
        });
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
