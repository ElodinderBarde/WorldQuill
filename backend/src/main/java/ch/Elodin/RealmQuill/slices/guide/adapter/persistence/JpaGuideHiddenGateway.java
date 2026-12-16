package ch.Elodin.RealmQuill.slices.guide.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.guide.entity.GuideHidden;
import ch.Elodin.RealmQuill.slices.guide.framework.persistence.GuideHiddenRepository;
import ch.Elodin.RealmQuill.slices.guide.usecase.GuideHiddenGateway;

import org.springframework.stereotype.Component;

@Component
public class JpaGuideHiddenGateway extends JpaEntityGateway<GuideHidden, Long> implements GuideHiddenGateway {

    public JpaGuideHiddenGateway(GuideHiddenRepository repository) {
        super(repository, GuideHidden.class);
    }
}
