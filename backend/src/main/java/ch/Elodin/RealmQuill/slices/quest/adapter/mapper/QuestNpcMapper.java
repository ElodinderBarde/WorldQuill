package ch.Elodin.RealmQuill.slices.quest.adapter.mapper;

import ch.Elodin.RealmQuill.slices.npc.entity.Npc;
import ch.Elodin.RealmQuill.slices.quest.entity.QuestNpc;
import ch.Elodin.RealmQuill.slices.quest.usecase.model.response.QuestNpcDto;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class QuestNpcMapper {

    public QuestNpcDto toDto(QuestNpc questNpc) {
        final QuestNpcDto dto = new QuestNpcDto();
        final Npc npc = questNpc.getNpc();
        dto.setQuestNpcId(questNpc.getQuestNpcId());
        dto.setNpcId(npc.getNpc_ID());
        final String firstname = npc.getFirstname() != null ? npc.getFirstname().getFirstname() : "";
        final String lastname = npc.getLastname() != null ? npc.getLastname().getLastname() : "";
        dto.setNpcName((firstname + " " + lastname).trim());
        dto.setQuestId(questNpc.getQuest().getQuestID());
        dto.setQuestName(questNpc.getQuest().getQuestName());
        dto.setFunction(questNpc.getFunction());
        return dto;
    }

    public List<QuestNpcDto> toDtos(List<QuestNpc> questNpcs) {
        return questNpcs.stream().map(this::toDto).toList();
    }
}
