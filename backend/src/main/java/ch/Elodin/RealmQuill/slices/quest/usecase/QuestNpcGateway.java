package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.quest.entity.QuestNpc;

import java.util.List;

public interface QuestNpcGateway extends EntityGateway<QuestNpc, Integer> {

    List<QuestNpc> findByQuestId(int questId);

    List<QuestNpc> findByNpcId(int npcId);
}
