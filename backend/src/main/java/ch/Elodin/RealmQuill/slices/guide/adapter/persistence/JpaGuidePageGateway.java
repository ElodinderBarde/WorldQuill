package ch.Elodin.RealmQuill.slices.guide.adapter.persistence;

import ch.Elodin.RealmQuill.core.adapter.persistence.JpaEntityGateway;
import ch.Elodin.RealmQuill.slices.guide.entity.GuidePage;
import ch.Elodin.RealmQuill.slices.guide.framework.persistence.GuidePageRepository;
import ch.Elodin.RealmQuill.slices.guide.usecase.GuidePageGateway;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class JpaGuidePageGateway extends JpaEntityGateway<GuidePage, Long> implements GuidePageGateway {

    private final GuidePageRepository repository;

    public JpaGuidePageGateway(GuidePageRepository repository) {
        super(repository, GuidePage.class);
        this.repository = repository;
    }

    @Override
    public List<GuidePage> findByTitle(String title) {
        return repository.findByTitle(title);
    }

    @Override
    public long count() {
        return repository.count();
    }
}
