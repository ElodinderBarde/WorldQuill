package ch.Elodin.RealmQuill.slices.quest.framework.config;

import ch.Elodin.RealmQuill.slices.quest.usecase.NoticeJobInteractor;
import ch.Elodin.RealmQuill.slices.quest.usecase.NoticeJobTemplateGateway;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Wiring of the nonsense jobs of the notice board. */
@Configuration
public class NoticeBoardConfig {

    @Bean
    public NoticeJobInteractor noticeJobInteractor(NoticeJobTemplateGateway templates) {
        return new NoticeJobInteractor(templates, new JsonDefaultNoticeJobs());
    }
}
