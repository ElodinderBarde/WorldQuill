package ch.Elodin.RealmQuill.slices.quest.adapter.mapper;

import ch.Elodin.RealmQuill.slices.quest.entity.Quest;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.QuestDto;
import ch.Elodin.RealmQuill.slices.world.entity.Location;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class QuestMapper {

    public QuestDto toDto(Quest quest) {
        final QuestDto dto = new QuestDto();
        dto.setQuestID(quest.getQuestID());
        dto.setQuestName(quest.getQuestName());
        dto.setDescription(quest.getDescription());
        dto.setStatus(quest.getStatus());
        dto.setGroup(quest.getGroup());
        dto.setRewardCopper(quest.getRewardCopper());
        dto.setRewardItemId(quest.getRewardItem() == null ? null : quest.getRewardItem().getId());
        dto.setRewardItemName(quest.getRewardItem() == null ? null : quest.getRewardItem().getItemName());
        dto.setRewardText(quest.getRewardText());
        dto.setNotes(quest.getNotes());
        dto.setActive(quest.isActive());
        dto.setPreviousQuestId(quest.getPreviousQuest() != null ? quest.getPreviousQuest().getQuestID() : 0);
        // A quest without campaign is possible (QuestInteractor.create); 0 = no campaign.
        dto.setCampaignId(quest.getCampaign() != null ? quest.getCampaign().getId() : 0);
        dto.setLocationName(locationName(quest.getQuestlocation()));
        dto.setLocationId(quest.getQuestlocation() != null ? quest.getQuestlocation().getId() : 0);
        dto.setStartCondition(quest.getStartCondition());
        dto.setPosted(quest.isPosted());
        dto.setMainQuest(quest.isMainQuest());
        dto.setEndCondition(quest.getEndCondition());
        return dto;
    }

    public List<QuestDto> toDtos(List<Quest> quests) {
        return quests.stream().map(this::toDto).toList();
    }

    private String locationName(Location location) {
        if (location == null) {
            return null;
        }
        if (location.getCity() != null) {
            return location.getCity().getCityName();
        }
        if (location.getVillage() != null) {
            return location.getVillage().getName();
        }
        return location.getLocationName();
    }
}
