package ch.Elodin.RealmQuill.slices.quest.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.quest.entity.NoticeJobTemplate;
import ch.Elodin.RealmQuill.slices.quest.framework.persistence.NoticeJobTemplateRepository;
import ch.Elodin.RealmQuill.slices.quest.usecase.NoticeJobTemplateGateway;

import org.springframework.stereotype.Component;

@Component
public class JpaNoticeJobTemplateGateway extends JpaEntityGateway<NoticeJobTemplate, Long> implements NoticeJobTemplateGateway {

    public JpaNoticeJobTemplateGateway(NoticeJobTemplateRepository repository) {
        super(repository, NoticeJobTemplate.class);
    }
}
