package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.quest.entity.Quest;

import java.util.List;

public interface QuestGateway extends EntityGateway<Quest, Integer> {

    List<Quest> findActive();
}
