package ch.Elodin.RealmQuill.slices.quest.usecase;

import ch.Elodin.RealmQuill.core.usecase.gateway.EntityGateway;
import ch.Elodin.RealmQuill.slices.quest.entity.NoticeJobTemplate;

/** Nonsense jobs of the current user (the tenant restricts every query, also findAll). */
public interface NoticeJobTemplateGateway extends EntityGateway<NoticeJobTemplate, Long> {
}
